/**
 * services/drive.js
 * ---------------------------------------------------------------------------
 * Google Drive integration, Node port of DriveService.gs. Maintains the
 * <ROOT>/<TypeFolder> hierarchy, validates + stores uploaded files, and
 * returns shareable links + a thumbnail URL. `requireRole('Teacher')` is
 * enforced at the route layer (routes/upload.js), not here.
 * ---------------------------------------------------------------------------
 */

const { Readable } = require('node:stream');
const { drive } = require('@googleapis/drive');
const { CONFIG } = require('../config');
const { ApiError, getAuth } = require('./sheets');

let driveClient;
function getClient() {
  if (!driveClient) {
    driveClient = drive({ version: 'v3', auth: getAuth() });
  }
  return driveClient;
}

/** Test-only hook: swap in a stubbed client so no real API calls are made. */
function _setClientForTests(fake) {
  driveClient = fake;
  folderIdCache.clear();
}

/* ----------------------------- Folder logic ----------------------------- */

// Cache of folder-ID promises, keyed by folder name. Storing the in-flight
// promise dedups concurrent first resolutions (no duplicate Drive folders);
// a rejected promise is evicted so one transient error can't stick forever.
const folderIdCache = new Map();

function resolveFolderId(name, getParentId) {
  if (!folderIdCache.has(name)) {
    const promise = getParentId()
      .then((parentId) => findOrCreateFolder(name, parentId))
      .catch((err) => {
        folderIdCache.delete(name);
        throw err;
      });
    folderIdCache.set(name, promise);
  }
  return folderIdCache.get(name);
}

async function findOrCreateFolder(name, parentId) {
  const client = getClient();
  const q = `name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and '${parentId}' in parents and trashed = false`;
  const listRes = await client.files.list({ q });
  const existing = listRes.data && listRes.data.files && listRes.data.files[0];
  if (existing) return existing.id;

  const createRes = await client.files.create({
    requestBody: {
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId]
    },
    fields: 'id'
  });
  return createRes.data.id;
}

/** Returns (creating if needed) the application's root Drive folder ID. */
function getRootFolderId() {
  if (CONFIG.DRIVE_ROOT_ID) return Promise.resolve(CONFIG.DRIVE_ROOT_ID);
  return resolveFolderId(CONFIG.ROOT_FOLDER_NAME, () => Promise.resolve('root'));
}

/**
 * Returns (creating if needed) the sub-folder ID for a media type.
 * @param {string} mediaType A value from CONFIG.MEDIA_TYPES.
 * @return {Promise<string>}
 */
function getTypeFolder(mediaType) {
  const folderName = CONFIG.TYPE_FOLDERS[mediaType] || 'Other';
  return resolveFolderId(folderName, getRootFolderId);
}

/* -------------------------------- Helpers ------------------------------- */

/** Lower-cased file extension without the dot. */
function getExtension(fileName) {
  const idx = String(fileName).lastIndexOf('.');
  return idx === -1 ? '' : String(fileName).slice(idx + 1).toLowerCase();
}

/** Builds a thumbnail URL for a Drive file. */
function buildThumbnailUrl(fileId) {
  return 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w640';
}

/* -------------------------------- Upload -------------------------------- */

/**
 * Uploads a file to Drive and returns link metadata. Validation-only
 * (permission check happens at the route via requireRole('Teacher')).
 * @param {Object} payload
 * @param {string} payload.data       Base64-encoded file contents (no data-URI prefix).
 * @param {string} payload.fileName   Original file name including extension.
 * @param {string} payload.mimeType   MIME type reported by the browser.
 * @param {string} payload.mediaType  One of CONFIG.MEDIA_TYPES (decides the folder).
 * @return {Promise<Object>} { fileId, url, downloadUrl, thumbnailUrl, fileName, size }
 */
async function uploadFile(payload) {
  payload = payload || {};

  if (!payload.data || !payload.fileName) {
    throw new ApiError(400, 'Upload failed: missing file data.');
  }

  // --- Security validation -------------------------------------------------
  const ext = getExtension(payload.fileName);
  if (CONFIG.ALLOWED_EXTENSIONS.indexOf(ext) === -1) {
    throw new ApiError(400, 'File type ".' + ext + '" is not allowed.');
  }

  const buf = Buffer.from(payload.data, 'base64');
  if (buf.length > CONFIG.MAX_FILE_SIZE) {
    throw new ApiError(400, 'File exceeds the maximum size of ' +
      Math.round(CONFIG.MAX_FILE_SIZE / 1024 / 1024) + ' MB.');
  }

  // --- Store in the type-specific folder ----------------------------------
  const mediaType = CONFIG.MEDIA_TYPES.indexOf(payload.mediaType) !== -1
    ? payload.mediaType
    : 'Document';
  const folderId = await getTypeFolder(mediaType);

  const client = getClient();
  const createRes = await client.files.create({
    requestBody: { name: payload.fileName, parents: [folderId] },
    media: { mimeType: payload.mimeType || 'application/octet-stream', body: Readable.from(buf) },
    fields: 'id'
  });
  const fileId = createRes.data.id;

  // --- Configure public/shared access -------------------------------------
  try {
    await client.permissions.create({
      fileId,
      requestBody: { role: 'reader', type: 'anyone' }
    });
  } catch (err) {
    // Some Workspace policies block link sharing; the file is still usable
    // by domain members. Swallow so the upload itself succeeds.
    console.warn('permissions.create failed: ' + err.message);
  }

  return {
    fileId,
    url: 'https://drive.google.com/file/d/' + fileId + '/view',
    downloadUrl: 'https://drive.google.com/uc?export=download&id=' + fileId,
    thumbnailUrl: buildThumbnailUrl(fileId),
    fileName: payload.fileName,
    size: buf.length
  };
}

/**
 * Moves a Drive file to the trash (best-effort). Called when media is deleted.
 * @param {string} fileId Drive file ID.
 * @return {Promise<boolean>} True if trashed.
 */
async function trashDriveFile(fileId) {
  if (!fileId) return false;
  try {
    await getClient().files.update({ fileId, requestBody: { trashed: true } });
    return true;
  } catch (err) {
    console.warn('trashDriveFile failed for ' + fileId + ': ' + err.message);
    return false;
  }
}

module.exports = {
  uploadFile,
  trashDriveFile,
  buildThumbnailUrl,
  getTypeFolder,
  _setClientForTests
};
