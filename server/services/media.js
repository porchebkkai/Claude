/**
 * services/media.js
 * ---------------------------------------------------------------------------
 * Node port of MediaService.gs: CRUD + search over the MediaDatabase tab,
 * plus view-count/download analytics. Validation order, error messages, and
 * return shapes are ported verbatim from validateMediaRecord_() and friends.
 * ---------------------------------------------------------------------------
 */

const { CONFIG } = require('../config');
const { ApiError, generateId, withLock, readAll, findById, updateById, deleteRow, append } = require('./sheets');
const { trashDriveFile } = require('./drive');

const MEDIA = CONFIG.SHEETS.MEDIA;

/**
 * Validates and normalises an incoming media record. Exact port of
 * validateMediaRecord_ (MediaService.gs): same field order (so the first
 * failing check wins the same way), same messages.
 * @param {Object} record Raw record.
 * @param {boolean} [partial] If true, only validate provided fields (updates).
 * @return {Object} Cleaned record.
 */
function validateMediaRecord(record, partial) {
  record = record || {};
  const out = {};

  function req(field, label) {
    const v = String(record[field] == null ? '' : record[field]).trim();
    if (!partial && !v) throw new ApiError(400, label + ' is required.');
    if (v) out[field] = v;
  }

  req('title', 'Media Title');
  if (!partial || record.mediaType !== undefined) {
    const t = String(record.mediaType || '').trim();
    if (!partial && CONFIG.MEDIA_TYPES.indexOf(t) === -1) {
      throw new ApiError(400, 'A valid Media Type is required.');
    }
    if (t) out.mediaType = t;
  }
  req('department', 'Department / Subject Group');
  req('gradeLevel', 'Grade Level');

  ['description', 'creatorName', 'driveFileId', 'thumbnailUrl'].forEach((f) => {
    if (record[f] !== undefined) out[f] = String(record[f]).trim();
  });

  if (record.driveLink !== undefined) {
    const link = String(record.driveLink).trim();
    if (link && !/^https?:\/\//i.test(link)) {
      throw new ApiError(400, 'URL must start with http:// or https://');
    }
    out.driveLink = link;
  }

  if (record.status !== undefined) {
    const s = String(record.status).trim();
    if (s && CONFIG.STATUS_OPTIONS.indexOf(s) === -1) {
      throw new ApiError(400, 'Invalid Publication Status.');
    }
    out.status = s;
  }

  // A media item must have either a Drive file or an external link.
  if (!partial) {
    const hasFile = out.driveFileId || out.driveLink;
    if (!hasFile && out.mediaType !== 'Link') {
      throw new ApiError(400, 'A file or URL is required for this media type.');
    }
    if (out.mediaType === 'Link' && !out.driveLink) {
      throw new ApiError(400, 'A Link media item requires an external URL.');
    }
  }

  return out;
}

/** Ensures viewCount is numeric on the way out; keeps _row + all other fields. */
function toTransport(m) {
  return { ...m, viewCount: Number(m.viewCount) || 0 };
}

/** Sort comparator: newest upload first. */
function byUploadDateDesc(a, b) {
  return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime();
}

/** Slices an array into a page envelope; items are mapped through toTransport. */
function paginate(items, page, pageSize) {
  page = Math.max(1, Number(page) || 1);
  pageSize = Math.max(1, Number(pageSize) || CONFIG.DEFAULT_PAGE_SIZE);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize).map(toTransport),
    total,
    page,
    pageSize,
    totalPages
  };
}

/**
 * Creates a new media record.
 * @param {Object} record Front-end media object (see CONFIG.MEDIA_COLUMNS keys).
 * @param {string} userEmail Caller's email, used as the creatorName fallback.
 * @return {Promise<Object>} The saved record (transport form, no _row).
 */
async function saveMediaData(record, userEmail) {
  const clean = validateMediaRecord(record, false);

  return withLock(async () => {
    const row = {
      mediaId: generateId('MED'),
      title: clean.title,
      mediaType: clean.mediaType,
      department: clean.department,
      gradeLevel: clean.gradeLevel,
      description: clean.description || '',
      creatorName: clean.creatorName || userEmail,
      uploadDate: new Date().toISOString(),
      driveLink: clean.driveLink || '',
      driveFileId: clean.driveFileId || '',
      thumbnailUrl: clean.thumbnailUrl || '',
      viewCount: 0,
      status: clean.status || CONFIG.DEFAULT_STATUS
    };
    await append(MEDIA, row.mediaId, row);
    return row;
  });
}

/**
 * Returns a paginated slice of all media, newest first.
 * @param {Object} [params]
 * @return {Promise<Object>} { items, total, page, pageSize, totalPages }
 */
async function getMediaList(params) {
  params = params || {};
  const all = await readAll(MEDIA);
  all.sort(byUploadDateDesc);
  return paginate(all, params.page, params.pageSize);
}

/**
 * Filtered + paginated search.
 * @param {Object} params q/type/department/gradeLevel/status/page/pageSize.
 * @return {Promise<Object>} Same shape as getMediaList.
 */
async function searchMedia(params) {
  params = params || {};
  const q = String(params.q || '').toLowerCase().trim();

  const all = await readAll(MEDIA);
  const filtered = all.filter((m) => {
    if (params.type && m.mediaType !== params.type) return false;
    if (params.department && m.department !== params.department) return false;
    if (params.gradeLevel && m.gradeLevel !== params.gradeLevel) return false;
    if (params.status && m.status !== params.status) return false;
    if (q) {
      const hay = (m.title + ' ' + m.description + ' ' + m.creatorName + ' ' + m.department).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  filtered.sort(byUploadDateDesc);
  return paginate(filtered, params.page, params.pageSize);
}

/**
 * Returns a single media record by ID and increments its view count.
 * @param {string} mediaId Media ID.
 * @return {Promise<Object|null>}
 */
async function getMediaById(mediaId) {
  // ponytail: the miss-check read happens inside the lock too (not just the
  // write) -- withLock is a plain promise queue, not a real mutex, so reading
  // outside it let a concurrent PUT's changes get clobbered by this stale
  // snapshot, and two concurrent GETs would both compute the same "next"
  // count (lost increment). Re-fetching inside the lock, same as
  // incrementViewCount, makes read-modify-write atomic w.r.t. other lock users.
  return withLock(async () => {
    const found = await findById(MEDIA, mediaId);
    if (!found) return null;

    const next = (Number(found.viewCount) || 0) + 1;
    const rest = { ...found };
    delete rest._row;
    await updateById(MEDIA, mediaId, { ...rest, viewCount: next });
    return toTransport({ ...found, viewCount: next });
  });
}

/**
 * Updates editable fields of a media record. Immutable fields (mediaId,
 * uploadDate, viewCount) are always preserved from the existing row.
 * @param {string} mediaId Media ID.
 * @param {Object} fields Fields to change.
 * @return {Promise<Object>} Updated record (transport form, with _row).
 */
async function updateMedia(mediaId, fields) {
  const clean = validateMediaRecord(fields, true);

  return withLock(async () => {
    const found = await findById(MEDIA, mediaId);
    if (!found) throw new ApiError(404, 'Media not found: ' + mediaId);

    const merged = {};
    CONFIG.MEDIA_COLUMNS.forEach((field) => {
      merged[field] = (clean[field] !== undefined && field !== 'mediaId' &&
                       field !== 'uploadDate' && field !== 'viewCount')
        ? clean[field]
        : found[field];
    });

    await updateById(MEDIA, mediaId, merged);
    return toTransport({ ...merged, _row: found._row });
  });
}

/**
 * Deletes a media record and best-effort trashes its associated Drive file.
 * @param {string} mediaId Media ID.
 * @return {Promise<Object>} { success: true, mediaId }
 */
async function deleteMedia(mediaId) {
  return withLock(async () => {
    const found = await findById(MEDIA, mediaId);
    if (!found) throw new ApiError(404, 'Media not found: ' + mediaId);

    if (found.driveFileId) {
      await trashDriveFile(found.driveFileId);
    }
    await deleteRow(MEDIA, found._row);
    return { success: true, mediaId };
  });
}

/**
 * Increments the stored view count for a media record.
 * @param {string} mediaId Media ID.
 * @return {Promise<number>} New view count (0 if the record doesn't exist).
 */
async function incrementViewCount(mediaId) {
  return withLock(async () => {
    const found = await findById(MEDIA, mediaId);
    if (!found) return 0;

    const next = (Number(found.viewCount) || 0) + 1;
    const rest = { ...found };
    delete rest._row;
    await updateById(MEDIA, mediaId, { ...rest, viewCount: next });
    return next;
  });
}

/**
 * Logs a download/open action in the Downloads sheet for analytics.
 * @param {string} mediaId Media ID.
 * @param {string} [action] 'open' passes through; anything else -> 'download'.
 * @param {string} userEmail Caller's email.
 * @return {Promise<Object>} { success: true }
 */
async function recordDownload(mediaId, action, userEmail) {
  const downloadId = generateId('DL');
  const safeAction = action === 'open' ? 'open' : 'download';
  await append(CONFIG.SHEETS.DOWNLOADS, downloadId, {
    downloadId,
    mediaId,
    userEmail,
    action: safeAction,
    timestamp: new Date().toISOString()
  });
  return { success: true };
}

module.exports = {
  validateMediaRecord,
  toTransport,
  saveMediaData,
  getMediaList,
  searchMedia,
  getMediaById,
  updateMedia,
  deleteMedia,
  incrementViewCount,
  recordDownload
};
