const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG } = require('../config');
const { ApiError, _setClientForTests } = require('../services/sheets');
const { _setClientForTests: _setDriveClientForTests } = require('../services/drive');
const {
  validateMediaRecord,
  saveMediaData,
  getMediaList,
  searchMedia,
  getMediaById,
  updateMedia,
  deleteMedia,
  recordDownload
} = require('../services/media');

const TS = '2024-01-01T00:00:00.000Z';

/**
 * In-memory fake Sheets client implementing just enough of the v4 API
 * surface that services/sheets.js calls: values.get/append/update and
 * spreadsheets.get/batchUpdate (for deleteRow). `tables` maps tab name to
 * an array of [id, timestamp, jsonString] rows (row index 0 == sheet row 2).
 */
function makeFakeClient(tables) {
  const sheetIds = {};
  let next = 1;
  Object.keys(tables).forEach((t) => { sheetIds[t] = next++; });

  return {
    spreadsheets: {
      get: async () => ({
        data: { sheets: Object.keys(tables).map((t) => ({ properties: { title: t, sheetId: sheetIds[t] } })) }
      }),
      values: {
        get: async ({ range }) => {
          const [tab, cellRange] = range.split('!');
          const rows = tables[tab] || [];
          if (cellRange === 'A2:C') return { data: { values: rows.map((r) => r.slice()) } };
          if (cellRange === 'A2:A') return { data: { values: rows.map((r) => [r[0]]) } };
          const cellMatch = /^C(\d+)$/.exec(cellRange);
          if (cellMatch) {
            const row = rows[Number(cellMatch[1]) - 2];
            return { data: { values: row ? [[row[2]]] : [] } };
          }
          throw new Error('fake client: unsupported range ' + range);
        },
        append: async ({ range, requestBody }) => {
          const tab = range.split('!')[0];
          tables[tab] = tables[tab] || [];
          tables[tab].push(requestBody.values[0]);
        },
        update: async ({ range, requestBody }) => {
          const [tab, cellRange] = range.split('!');
          const m = /^A(\d+):C(\d+)$/.exec(cellRange);
          tables[tab][Number(m[1]) - 2] = requestBody.values[0];
        }
      },
      batchUpdate: async ({ requestBody }) => {
        const { sheetId, startIndex, endIndex } = requestBody.requests[0].deleteDimension.range;
        const tab = Object.keys(sheetIds).find((t) => sheetIds[t] === sheetId);
        // startIndex/endIndex are 0-indexed grid rows *including* the header
        // row (grid row 0); tables[tab] holds only data rows, so shift by 1.
        tables[tab].splice(startIndex - 1, endIndex - startIndex);
      }
    }
  };
}

/** Seeds MediaDatabase (+ any other tabs) from plain payload objects. */
function seed(mediaPayloads, extraTabs = {}) {
  const tables = {
    [CONFIG.SHEETS.MEDIA]: mediaPayloads.map((p) => [p.mediaId, TS, JSON.stringify(p)]),
    [CONFIG.SHEETS.DOWNLOADS]: []
  };
  Object.assign(tables, extraTabs);
  _setClientForTests(makeFakeClient(tables));
  return tables;
}

function validRecord(overrides = {}) {
  return {
    title: 'Photosynthesis',
    mediaType: 'PDF',
    department: 'Science',
    gradeLevel: 'Grade 5',
    driveFileId: 'file-1',
    ...overrides
  };
}

/* ------------------------------ validateMediaRecord ------------------------------ */

test('validateMediaRecord: missing title -> exact message', () => {
  assert.throws(
    () => validateMediaRecord(validRecord({ title: '' })),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 400); assert.equal(err.message, 'Media Title is required.'); return true; }
  );
});

test('validateMediaRecord: invalid mediaType (full mode) -> exact message', () => {
  assert.throws(
    () => validateMediaRecord(validRecord({ mediaType: 'Bogus' })),
    (err) => { assert.equal(err.message, 'A valid Media Type is required.'); return true; }
  );
});

test('validateMediaRecord: invalid status -> exact message', () => {
  assert.throws(
    () => validateMediaRecord(validRecord({ status: 'Bogus' })),
    (err) => { assert.equal(err.message, 'Invalid Publication Status.'); return true; }
  );
});

test('validateMediaRecord: bad URL -> exact message', () => {
  assert.throws(
    () => validateMediaRecord(validRecord({ driveFileId: undefined, driveLink: 'ftp://nope' })),
    (err) => { assert.equal(err.message, 'URL must start with http:// or https://'); return true; }
  );
});

test('validateMediaRecord: Link type without URL -> exact message', () => {
  assert.throws(
    () => validateMediaRecord(validRecord({ mediaType: 'Link', driveFileId: undefined })),
    (err) => { assert.equal(err.message, 'A Link media item requires an external URL.'); return true; }
  );
});

test('validateMediaRecord: no file and no URL for a non-Link type -> exact message', () => {
  assert.throws(
    () => validateMediaRecord(validRecord({ driveFileId: undefined })),
    (err) => { assert.equal(err.message, 'A file or URL is required for this media type.'); return true; }
  );
});

test('validateMediaRecord: partial mode lets an invalid mediaType pass through', () => {
  const clean = validateMediaRecord({ mediaType: 'Bogus' }, true);
  assert.equal(clean.mediaType, 'Bogus');
});

test('validateMediaRecord: partial mode does not require missing fields', () => {
  const clean = validateMediaRecord({ description: 'x' }, true);
  assert.deepEqual(clean, { description: 'x' });
});

/* --------------------------------- saveMediaData --------------------------------- */

test('saveMediaData: shape, defaults, and creatorName fallback', async () => {
  seed([]);
  const row = await saveMediaData(validRecord({ creatorName: '' }), 'teacher@example.com');

  assert.match(row.mediaId, /^MED-\d+-\d{1,3}$/);
  assert.equal(row.viewCount, 0);
  assert.equal(row.status, 'Published');
  assert.equal(row.creatorName, 'teacher@example.com');
  assert.equal(row._row, undefined);
});

test('saveMediaData: explicit creatorName wins over the email fallback', async () => {
  seed([]);
  const row = await saveMediaData(validRecord({ creatorName: 'Ms. Ada' }), 'teacher@example.com');
  assert.equal(row.creatorName, 'Ms. Ada');
});

/* ----------------------------------- pagination ----------------------------------- */

function mediaPayload(id, title, uploadDate, extra = {}) {
  return {
    mediaId: id, title, mediaType: 'PDF', department: 'Science', gradeLevel: 'Grade 5',
    description: '', creatorName: 'Teacher', uploadDate, driveLink: '', driveFileId: 'f',
    thumbnailUrl: '', viewCount: 0, status: 'Published', ...extra
  };
}

test('getMediaList: clamps page/pageSize and computes totalPages >= 1', async () => {
  const items = [1, 2, 3].map((n) => mediaPayload('MED-' + n, 'T' + n, `2024-01-0${n}T00:00:00.000Z`));
  seed(items);

  const zeroPage = await getMediaList({ page: 0, pageSize: -5 });
  assert.equal(zeroPage.page, 1);
  assert.equal(zeroPage.pageSize, 1);
  assert.equal(zeroPage.totalPages, 3);

  const noParams = await getMediaList({});
  assert.equal(noParams.pageSize, CONFIG.DEFAULT_PAGE_SIZE);
  assert.equal(noParams.totalPages, 1);
  assert.equal(noParams.total, 3);
  // Newest first.
  assert.deepEqual(noParams.items.map((i) => i.mediaId), ['MED-3', 'MED-2', 'MED-1']);
});

/* ------------------------------------- search ------------------------------------- */

test('searchMedia: q matches department substring; type filter is exact', async () => {
  seed([
    mediaPayload('MED-1', 'Algebra basics', '2024-01-01T00:00:00.000Z', { department: 'Mathematics', mediaType: 'PDF' }),
    mediaPayload('MED-2', 'Cell biology', '2024-01-02T00:00:00.000Z', { department: 'Science', mediaType: 'Video' })
  ]);

  const byDept = await searchMedia({ q: 'science' });
  assert.deepEqual(byDept.items.map((i) => i.mediaId), ['MED-2']);

  const byType = await searchMedia({ type: 'Video' });
  assert.deepEqual(byType.items.map((i) => i.mediaId), ['MED-2']);

  const noMatch = await searchMedia({ type: 'Audio' });
  assert.equal(noMatch.total, 0);
});

/* ----------------------------------- getMediaById ---------------------------------- */

test('getMediaById: increments the stored view count and returns it', async () => {
  const tables = seed([mediaPayload('MED-1', 'Doc', TS, { viewCount: 5 })]);
  const result = await getMediaById('MED-1');
  assert.equal(result.viewCount, 6);

  const stored = JSON.parse(tables[CONFIG.SHEETS.MEDIA][0][2]);
  assert.equal(stored.viewCount, 6);
});

test('getMediaById: missing id -> null', async () => {
  seed([]);
  assert.equal(await getMediaById('nope'), null);
});

test('getMediaById: concurrent GET does not clobber a concurrent PUT (read must happen inside the lock)', async () => {
  const tables = seed([mediaPayload('MED-1', 'Old title', TS, { viewCount: 5 })]);

  await Promise.all([
    getMediaById('MED-1'),
    updateMedia('MED-1', { title: 'New title' })
  ]);

  const stored = JSON.parse(tables[CONFIG.SHEETS.MEDIA][0][2]);
  assert.equal(stored.title, 'New title');
});

test('getMediaById: two concurrent GETs on the same id both land (no lost increment)', async () => {
  const tables = seed([mediaPayload('MED-1', 'Doc', TS, { viewCount: 5 })]);

  const [a, b] = await Promise.all([getMediaById('MED-1'), getMediaById('MED-1')]);

  assert.deepEqual([a.viewCount, b.viewCount].sort(), [6, 7]);
  const stored = JSON.parse(tables[CONFIG.SHEETS.MEDIA][0][2]);
  assert.equal(stored.viewCount, 7);
});

/* ----------------------------------- updateMedia ----------------------------------- */

test('updateMedia: preserves immutable fields (viewCount, uploadDate) and updates others', async () => {
  seed([mediaPayload('MED-1', 'Old title', TS, { viewCount: 3 })]);

  const updated = await updateMedia('MED-1', { title: 'New title', viewCount: 999, uploadDate: '2099-01-01T00:00:00.000Z' });

  assert.equal(updated.title, 'New title');
  assert.equal(updated.viewCount, 3);
  assert.equal(updated.uploadDate, TS);
  assert.ok(updated._row);
});

test('updateMedia: missing id -> exact 404 message', async () => {
  seed([]);
  await assert.rejects(
    () => updateMedia('nope', { title: 'x' }),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 404); assert.equal(err.message, 'Media not found: nope'); return true; }
  );
});

/* ----------------------------------- deleteMedia ------------------------------------ */

test('deleteMedia: removes the row and trashes the Drive file (best-effort)', async () => {
  const tables = seed([mediaPayload('MED-1', 'Doc', TS, { driveFileId: 'file-1' })]);
  _setDriveClientForTests({
    files: { update: async () => ({ data: {} }) }
  });

  const result = await deleteMedia('MED-1');
  assert.deepEqual(result, { success: true, mediaId: 'MED-1' });
  assert.equal(tables[CONFIG.SHEETS.MEDIA].length, 0);
});

test('deleteMedia: missing id -> exact 404 message', async () => {
  seed([]);
  await assert.rejects(
    () => deleteMedia('nope'),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 404); assert.equal(err.message, 'Media not found: nope'); return true; }
  );
});

/* ---------------------------------- recordDownload ----------------------------------- */

test('recordDownload: coerces unknown action to "download" and passes "open" through', async () => {
  const tables = seed([]);

  await recordDownload('MED-1', 'xyz', 'viewer@example.com');
  await recordDownload('MED-1', 'open', 'viewer@example.com');

  const logged = tables[CONFIG.SHEETS.DOWNLOADS].map((r) => JSON.parse(r[2]));
  assert.equal(logged[0].action, 'download');
  assert.equal(logged[1].action, 'open');
  assert.equal(logged[0].mediaId, 'MED-1');
  assert.equal(logged[0].userEmail, 'viewer@example.com');
});
