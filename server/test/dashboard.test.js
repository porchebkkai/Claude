const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG } = require('../config');
const { _setClientForTests } = require('../services/sheets');
const { getDashboardData } = require('../services/dashboard');

const TS = '2024-01-01T00:00:00.000Z';

/**
 * In-memory fake Sheets client implementing just enough of the v4 API
 * surface that services/sheets.js calls: values.get (A2:C only, no writes
 * needed for this read-only service).
 */
function makeFakeClient(tables) {
  return {
    spreadsheets: {
      values: {
        get: async ({ range }) => {
          const [tab, cellRange] = range.split('!');
          const rows = tables[tab] || [];
          if (cellRange === 'A2:C') return { data: { values: rows.map((r) => r.slice()) } };
          throw new Error('fake client: unsupported range ' + range);
        }
      }
    }
  };
}

function seed(mediaPayloads, downloadPayloads = []) {
  const tables = {
    [CONFIG.SHEETS.MEDIA]: mediaPayloads.map((p, i) => [p.mediaId || `MED-${i}`, TS, JSON.stringify(p)]),
    [CONFIG.SHEETS.DOWNLOADS]: downloadPayloads.map((p, i) => [p.downloadId || `DL-${i}`, TS, JSON.stringify(p)])
  };
  _setClientForTests(makeFakeClient(tables));
  return tables;
}

function media(overrides = {}) {
  return {
    mediaId: 'MED-1',
    title: 'Sample',
    mediaType: 'Document',
    department: 'Science',
    gradeLevel: 'Grade 1',
    uploadDate: new Date().toISOString(),
    viewCount: 0,
    status: 'Published',
    ...overrides
  };
}

test('getDashboardData: byType seeds all MEDIA_TYPES at 0, increments only used ones', async () => {
  seed([media({ mediaType: 'Document' }), media({ mediaId: 'MED-2', mediaType: 'Document' })]);
  const data = await getDashboardData();
  assert.deepEqual(data.byType.labels, CONFIG.MEDIA_TYPES);
  const idx = CONFIG.MEDIA_TYPES.indexOf('Document');
  assert.equal(data.byType.values[idx], 2);
  CONFIG.MEDIA_TYPES.filter((t) => t !== 'Document').forEach((t) => {
    assert.equal(data.byType.values[CONFIG.MEDIA_TYPES.indexOf(t)], 0);
  });
});

test('getDashboardData: byStatus seeds all STATUS_OPTIONS at 0', async () => {
  seed([media({ status: 'Draft' })]);
  const data = await getDashboardData();
  assert.deepEqual(data.byStatus.labels, CONFIG.STATUS_OPTIONS);
  assert.equal(data.byStatus.values[CONFIG.STATUS_OPTIONS.indexOf('Draft')], 1);
  assert.equal(data.byStatus.values[CONFIG.STATUS_OPTIONS.indexOf('Published')], 0);
});

test('getDashboardData: byDepartment falls back to Uncategorised for blank department', async () => {
  seed([media({ department: '' }), media({ mediaId: 'MED-2', department: undefined })]);
  const data = await getDashboardData();
  assert.deepEqual(data.byDepartment.labels, ['Uncategorised']);
  assert.equal(data.byDepartment.values[0], 2);
  assert.equal(data.totals.departments, 1);
});

test('getDashboardData: totals.downloads counts only action === "download"', async () => {
  seed([media()], [
    { action: 'download' },
    { action: 'download' },
    { action: 'open' }
  ]);
  const data = await getDashboardData();
  assert.equal(data.totals.downloads, 2);
});

test('getDashboardData: uploadsByMonth always has exactly 6 labels', async () => {
  seed([media()]);
  const data = await getDashboardData();
  assert.equal(data.uploadsByMonth.labels.length, 6);
  assert.equal(data.uploadsByMonth.values.length, 6);
  // Current month's upload is counted in the last bucket.
  assert.equal(data.uploadsByMonth.values[5], 1);
});

test('getDashboardData: topViewed sorted desc by viewCount, capped at 5', async () => {
  const items = [1, 5, 3, 9, 2, 8, 0].map((v, i) => media({ mediaId: `MED-${i}`, viewCount: v }));
  seed(items);
  const data = await getDashboardData();
  assert.equal(data.topViewed.length, 5);
  assert.deepEqual(data.topViewed.map((m) => m.viewCount), [9, 8, 5, 3, 2]);
});

test('getDashboardData: recent sorted desc by uploadDate, capped at 5', async () => {
  const base = new Date('2024-06-01T00:00:00.000Z').getTime();
  const items = [0, 1, 2, 3, 4, 5, 6].map((i) => media({
    mediaId: `MED-${i}`,
    uploadDate: new Date(base + i * 86400000).toISOString()
  }));
  seed(items);
  const data = await getDashboardData();
  assert.equal(data.recent.length, 5);
  assert.deepEqual(data.recent.map((m) => m.mediaId), ['MED-6', 'MED-5', 'MED-4', 'MED-3', 'MED-2']);
});

test('getDashboardData: totals.media/views + viewCount coerced via toTransport', async () => {
  seed([media({ viewCount: '4' }), media({ mediaId: 'MED-2', viewCount: undefined })]);
  const data = await getDashboardData();
  assert.equal(data.totals.media, 2);
  assert.equal(data.totals.views, 4);
});
