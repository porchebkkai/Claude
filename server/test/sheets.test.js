const { test } = require('node:test');
const assert = require('node:assert/strict');
const { generateId, withLock, readAll, findById, _setClientForTests } = require('../services/sheets');

test('generateId produces "<prefix>-<timestamp>-<0..999>"', () => {
  const id = generateId('CAT');
  assert.match(id, /^CAT-\d+-\d{1,3}$/);
});

test('withLock serializes concurrent calls in submission order', async () => {
  const order = [];
  const slow = withLock(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
    order.push('slow');
  });
  const fast = withLock(async () => {
    order.push('fast');
  });
  await Promise.all([slow, fast]);
  assert.deepEqual(order, ['slow', 'fast']);
});

test('readAll skips a row with corrupt JSON and keeps the correct _row', async () => {
  _setClientForTests({
    spreadsheets: {
      values: {
        get: async () => ({
          data: {
            values: [
              ['id-1', '2024-01-01T00:00:00.000Z', '{"name":"Good"}'],
              ['id-2', '2024-01-01T00:00:00.000Z', '{not valid json'],
              ['id-3', '2024-01-01T00:00:00.000Z', '{"name":"Also good"}']
            ]
          }
        })
      }
    }
  });

  const rows = await readAll('Categories');
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { name: 'Good', _row: 2 });
  assert.deepEqual(rows[1], { name: 'Also good', _row: 4 });
});

test('findById returns null when the id is not present', async () => {
  _setClientForTests({
    spreadsheets: {
      values: {
        get: async () => ({ data: { values: [['id-1'], ['id-2']] } })
      }
    }
  });

  const result = await findById('Categories', 'missing-id');
  assert.equal(result, null);
});
