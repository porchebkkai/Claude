const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG } = require('../config');
const { ApiError, _setClientForTests } = require('../services/sheets');
const { getCategories, addCategory, updateCategory, deleteCategory } = require('../services/categories');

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
        tables[tab].splice(startIndex - 1, endIndex - startIndex);
      }
    }
  };
}

/** Seeds Categories from plain payload objects. */
function seed(categoryPayloads) {
  const tables = {
    [CONFIG.SHEETS.CATEGORIES]: categoryPayloads.map((p) => [p.categoryId, TS, JSON.stringify(p)])
  };
  _setClientForTests(makeFakeClient(tables));
  return tables;
}

function catPayload(id, name, overrides = {}) {
  return { categoryId: id, name, type: 'Department', description: '', createdDate: TS, ...overrides };
}

/* -------------------------------- getCategories -------------------------------- */

test('getCategories: returns rows with _row attached', async () => {
  seed([catPayload('CAT-1', 'Science')]);
  const rows = await getCategories();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, 'Science');
  assert.equal(rows[0]._row, 2);
});

/* --------------------------------- addCategory ---------------------------------- */

test('addCategory: missing name -> exact 400 message', async () => {
  seed([]);
  await assert.rejects(
    () => addCategory({ name: '  ' }),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 400); assert.equal(err.message, 'Category name is required.'); return true; }
  );
});

test('addCategory: duplicate name is rejected case-insensitively with exact message', async () => {
  seed([catPayload('CAT-1', 'Science')]);
  await assert.rejects(
    () => addCategory({ name: 'SCIENCE' }),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 400); assert.equal(err.message, 'A category named "SCIENCE" already exists.'); return true; }
  );
});

test('addCategory: defaults type to Department, description to empty string', async () => {
  seed([]);
  const row = await addCategory({ name: 'Math' });
  assert.equal(row.type, 'Department');
  assert.equal(row.description, '');
  assert.match(row.categoryId, /^CAT-\d+-\d{1,3}$/);
});

/* -------------------------------- updateCategory --------------------------------- */

test('updateCategory: missing id -> exact 404 message', async () => {
  seed([]);
  await assert.rejects(
    () => updateCategory('nope', { name: 'x' }),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 404); assert.equal(err.message, 'Category not found.'); return true; }
  );
});

test('updateCategory: renaming to a name that already exists elsewhere is NOT blocked (no dup check on rename)', async () => {
  const tables = seed([catPayload('CAT-1', 'Science'), catPayload('CAT-2', 'Math')]);
  const result = await updateCategory('CAT-2', { name: 'Science' });
  assert.deepEqual(result, { success: true });

  const stored = JSON.parse(tables[CONFIG.SHEETS.CATEGORIES][1][2]);
  assert.equal(stored.name, 'Science');
});

test('updateCategory: preserves createdDate and fields not provided', async () => {
  const tables = seed([catPayload('CAT-1', 'Science', { description: 'orig-desc' })]);
  await updateCategory('CAT-1', { name: 'Science 2' });

  const stored = JSON.parse(tables[CONFIG.SHEETS.CATEGORIES][0][2]);
  assert.equal(stored.name, 'Science 2');
  assert.equal(stored.description, 'orig-desc');
  assert.equal(stored.createdDate, TS);
});

/* -------------------------------- deleteCategory --------------------------------- */

test('deleteCategory: missing id -> exact 404 message', async () => {
  seed([]);
  await assert.rejects(
    () => deleteCategory('nope'),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 404); assert.equal(err.message, 'Category not found.'); return true; }
  );
});

test('deleteCategory: removes the row and returns success', async () => {
  const tables = seed([catPayload('CAT-1', 'Science')]);
  const result = await deleteCategory('CAT-1');
  assert.deepEqual(result, { success: true });
  assert.equal(tables[CONFIG.SHEETS.CATEGORIES].length, 0);
});
