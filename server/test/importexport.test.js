const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG } = require('../config');
const { ApiError, _setClientForTests } = require('../services/sheets');
const {
  csvEscape,
  parseCsv,
  exportMediaCsv,
  importMediaCsv,
  generateReportPdf
} = require('../services/importexport');

const TS = '2024-01-01T00:00:00.000Z';

/**
 * In-memory fake Sheets client implementing just enough of the v4 API
 * surface that services/sheets.js calls: values.get/append and
 * spreadsheets.get (unused here but harmless).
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
          throw new Error('fake client: unsupported range ' + range);
        },
        append: async ({ range, requestBody }) => {
          const tab = range.split('!')[0];
          tables[tab] = tables[tab] || [];
          tables[tab].push(requestBody.values[0]);
        }
      }
    }
  };
}

function seed(mediaPayloads = [], downloadPayloads = []) {
  const tables = {
    [CONFIG.SHEETS.MEDIA]: mediaPayloads.map((p, i) => [p.mediaId || `MED-${i}`, TS, JSON.stringify(p)]),
    [CONFIG.SHEETS.DOWNLOADS]: downloadPayloads.map((p, i) => [p.downloadId || `DL-${i}`, TS, JSON.stringify(p)])
  };
  _setClientForTests(makeFakeClient(tables));
  return tables;
}

/* ------------------------------ csvEscape / parseCsv ------------------------------ */

test('csvEscape/parseCsv: field with comma, quote, and embedded newline round-trips', () => {
  const tricky = 'Hello, "World"\nNext line';
  const row = ['plain', tricky, ''];
  const line = row.map(csvEscape).join(',');
  const parsed = parseCsv(line);
  assert.deepEqual(parsed, [row]);
});

test('parseCsv: CRLF and lone CR normalise to \\n row breaks', () => {
  const text = 'a,b\r\nc,d\re,f';
  const parsed = parseCsv(text);
  assert.deepEqual(parsed, [['a', 'b'], ['c', 'd'], ['e', 'f']]);
});

/* --------------------------------- exportMediaCsv ---------------------------------- */

test('exportMediaCsv: header row equals CONFIG.MEDIA_HEADERS', async () => {
  seed([{ mediaId: 'MED-1', title: 'Sample', mediaType: 'Document', department: 'Science', gradeLevel: 'Grade 1', viewCount: 0, status: 'Published' }]);
  const result = await exportMediaCsv();
  const [headerLine] = result.content.split('\r\n');
  const parsedHeader = parseCsv(headerLine)[0];
  assert.deepEqual(parsedHeader, CONFIG.MEDIA_HEADERS);
  assert.equal(result.mimeType, 'text/csv');
  assert.match(result.fileName, /^IqraLibrary_Media_\d{8}_\d{4}\.csv$/);
});

/* --------------------------------- importMediaCsv ---------------------------------- */

test('importMediaCsv: empty csv -> exact error message', async () => {
  seed([]);
  await assert.rejects(
    () => importMediaCsv('', 'teacher@iqra.ac.th'),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 400); assert.equal(err.message, 'No CSV content provided.'); return true; }
  );
});

test('importMediaCsv: header-only csv -> exact error message', async () => {
  seed([]);
  await assert.rejects(
    () => importMediaCsv(CONFIG.MEDIA_HEADERS.join(','), 'teacher@iqra.ac.th'),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 400); assert.equal(err.message, 'CSV has no data rows.'); return true; }
  );
});

test('importMediaCsv: blank rows are skipped, valid rows imported and attributed to req.email', async () => {
  const tables = seed([]);
  const header = CONFIG.MEDIA_HEADERS.join(',');
  const validRow = CONFIG.MEDIA_COLUMNS.map((f) => {
    if (f === 'title') return 'My Title';
    if (f === 'mediaType') return 'Document';
    if (f === 'department') return 'Science';
    if (f === 'gradeLevel') return 'Grade 1';
    if (f === 'driveLink') return 'https://example.com/file';
    return '';
  }).join(',');
  const blankRow = CONFIG.MEDIA_COLUMNS.map(() => '').join(',');
  const csv = [header, validRow, blankRow].join('\r\n');

  const result = await importMediaCsv(csv, 'teacher@iqra.ac.th');
  assert.equal(result.imported, 1);
  assert.equal(result.skipped, 1);
  assert.deepEqual(result.errors, []);

  const stored = JSON.parse(tables[CONFIG.SHEETS.MEDIA][0][2]);
  assert.equal(stored.title, 'My Title');
  assert.equal(stored.creatorName, 'teacher@iqra.ac.th');
});

test('importMediaCsv: row missing a required field produces "Row <n>: <msg>"', async () => {
  seed([]);
  const header = CONFIG.MEDIA_HEADERS.join(',');
  // Missing title (required) - all other columns blank too.
  const badRow = CONFIG.MEDIA_COLUMNS.map((f) => (f === 'mediaType' ? 'Document' : '')).join(',');
  const csv = [header, badRow].join('\r\n');

  const result = await importMediaCsv(csv, 'teacher@iqra.ac.th');
  assert.equal(result.imported, 0);
  assert.equal(result.skipped, 1);
  assert.equal(result.errors.length, 1);
  assert.equal(result.errors[0], 'Row 2: Media Title is required.');
});

/* -------------------------------- generateReportPdf --------------------------------- */

test('generateReportPdf: returns a non-empty base64 PDF', async () => {
  seed([{ mediaId: 'MED-1', title: 'Sample', mediaType: 'Document', department: 'Science', gradeLevel: 'Grade 1', viewCount: 3, status: 'Published', uploadDate: TS }]);
  const result = await generateReportPdf();
  assert.equal(result.mimeType, 'application/pdf');
  assert.match(result.fileName, /^IqraLibrary_Report_\d{8}_\d{4}\.pdf$/);
  assert.ok(result.base64 && result.base64.length > 0);
  const buf = Buffer.from(result.base64, 'base64');
  assert.equal(buf.slice(0, 4).toString(), '%PDF');
});
