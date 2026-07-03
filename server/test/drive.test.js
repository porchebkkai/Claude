const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG } = require('../config');
const { ApiError } = require('../services/sheets');
const { uploadFile, trashDriveFile, getTypeFolder, _setClientForTests } = require('../services/drive');

/**
 * Fake Drive client. Folder lookups (`files.list`) are matched by the
 * `name = '<name>'` clause in the query; unknown names get created on the
 * fly via `files.create` and remembered in `folders` for later lookups.
 * File creation (media uploads) is recorded in `fileCreates`.
 */
function makeFakeClient(overrides = {}) {
  const folders = {};
  const listQueries = [];
  const fileCreates = [];
  let nextFolderId = 1;

  const client = {
    files: {
      list: async ({ q }) => {
        listQueries.push(q);
        const match = /name = '([^']+)'/.exec(q);
        const name = match && match[1];
        if (name && folders[name]) return { data: { files: [{ id: folders[name] }] } };
        return { data: { files: [] } };
      },
      create: async ({ requestBody, media }) => {
        if (requestBody.mimeType === 'application/vnd.google-apps.folder') {
          const id = 'folder-' + nextFolderId++;
          folders[requestBody.name] = id;
          return { data: { id } };
        }
        fileCreates.push({ requestBody, media });
        return { data: { id: 'file-abc' } };
      },
      update: async ({ fileId }) => {
        if (fileId === 'throw-me') throw new Error('update boom');
        return { data: {} };
      }
    },
    permissions: {
      create: async () => ({ data: {} })
    },
    ...overrides
  };

  return { client, folders, listQueries, fileCreates };
}

test('uploadFile: missing data/fileName -> exact 400 error', async () => {
  _setClientForTests(makeFakeClient().client);
  await assert.rejects(
    () => uploadFile({}),
    (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 400);
      assert.equal(err.message, 'Upload failed: missing file data.');
      return true;
    }
  );
});

test('uploadFile: disallowed extension -> exact 400 error', async () => {
  _setClientForTests(makeFakeClient().client);
  await assert.rejects(
    () => uploadFile({ data: 'aGVsbG8=', fileName: 'virus.exe' }),
    (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 400);
      assert.equal(err.message, 'File type ".exe" is not allowed.');
      return true;
    }
  );
});

test('uploadFile: oversize buffer -> exact 400 error computed from CONFIG.MAX_FILE_SIZE', async () => {
  _setClientForTests(makeFakeClient().client);
  const original = CONFIG.MAX_FILE_SIZE;
  CONFIG.MAX_FILE_SIZE = 1024 * 1024; // 1MB
  try {
    const twoMb = Buffer.alloc(2 * 1024 * 1024, 1).toString('base64');
    await assert.rejects(
      () => uploadFile({ data: twoMb, fileName: 'big.png' }),
      (err) => {
        assert.ok(err instanceof ApiError);
        assert.equal(err.status, 400);
        assert.equal(err.message, 'File exceeds the maximum size of 1 MB.');
        return true;
      }
    );
  } finally {
    CONFIG.MAX_FILE_SIZE = original;
  }
});

test('uploadFile: happy path stores in the type folder and returns exact link shape', async () => {
  const fake = makeFakeClient();
  _setClientForTests(fake.client);

  const data = Buffer.from('hello world').toString('base64');
  const result = await uploadFile({
    data,
    fileName: 'photo.jpg',
    mimeType: 'image/jpeg',
    mediaType: 'Image'
  });

  assert.ok(fake.listQueries.some((q) => q.includes("name = 'Images'")));
  assert.equal(fake.fileCreates.length, 1);
  assert.equal(fake.fileCreates[0].requestBody.parents[0], fake.folders.Images);

  assert.deepEqual(Object.keys(result).sort(), [
    'downloadUrl', 'fileId', 'fileName', 'size', 'thumbnailUrl', 'url'
  ].sort());
  assert.equal(result.fileId, 'file-abc');
  assert.equal(result.url, 'https://drive.google.com/file/d/file-abc/view');
  assert.equal(result.downloadUrl, 'https://drive.google.com/uc?export=download&id=file-abc');
  assert.equal(result.thumbnailUrl, 'https://drive.google.com/thumbnail?id=file-abc&sz=w640');
  assert.equal(result.fileName, 'photo.jpg');
  assert.equal(result.size, Buffer.from('hello world').length);
});

test('uploadFile: sharing failure does not fail the upload', async () => {
  const fake = makeFakeClient({
    permissions: { create: async () => { throw new Error('sharing denied'); } }
  });
  _setClientForTests(fake.client);

  const data = Buffer.from('doc bytes').toString('base64');
  const result = await uploadFile({ data, fileName: 'notes.txt', mediaType: 'Document' });
  assert.equal(result.fileId, 'file-abc');
});

test('trashDriveFile: falsy id -> false', async () => {
  _setClientForTests(makeFakeClient().client);
  assert.equal(await trashDriveFile(''), false);
  assert.equal(await trashDriveFile(null), false);
});

test('trashDriveFile: client error -> false (never throws)', async () => {
  _setClientForTests(makeFakeClient().client);
  assert.equal(await trashDriveFile('throw-me'), false);
});

test('trashDriveFile: success -> true', async () => {
  _setClientForTests(makeFakeClient().client);
  assert.equal(await trashDriveFile('file-abc'), true);
});

test('folder resolution: transient error is not cached; next call succeeds', async () => {
  const fake = makeFakeClient();
  let failOnce = true;
  const goodList = fake.client.files.list;
  fake.client.files.list = async (args) => {
    if (failOnce) { failOnce = false; throw new Error('transient Drive error'); }
    return goodList(args);
  };
  _setClientForTests(fake.client);

  await assert.rejects(() => getTypeFolder('Image'), /transient Drive error/);
  const folderId = await getTypeFolder('Image');
  assert.equal(folderId, fake.folders.Images);
});

test('folder resolution: concurrent first calls dedup to a single folder create', async () => {
  const fake = makeFakeClient();
  _setClientForTests(fake.client);

  const [a, b] = await Promise.all([getTypeFolder('Image'), getTypeFolder('Image')]);
  assert.equal(a, b);
  // One create for the root folder + one for Images; no duplicates.
  assert.equal(fake.listQueries.filter((q) => q.includes("name = 'Images'")).length, 1);
});
