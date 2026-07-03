const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG } = require('../config');
const { ApiError, _setClientForTests } = require('../services/sheets');
const { toggleFavorite, getMyFavorites, getComments, addComment, deleteComment } = require('../services/engagement');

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

/** Seeds Favorites + Comments from plain payload objects. */
function seed(favoritePayloads = [], commentPayloads = []) {
  const tables = {
    [CONFIG.SHEETS.FAVORITES]: favoritePayloads.map((p) => [p.favoriteId, TS, JSON.stringify(p)]),
    [CONFIG.SHEETS.COMMENTS]: commentPayloads.map((p) => [p.commentId, TS, JSON.stringify(p)])
  };
  _setClientForTests(makeFakeClient(tables));
  return tables;
}

/* -------------------------------- toggleFavorite -------------------------------- */

test('toggleFavorite: anonymous caller -> exact 401 message', async () => {
  seed([]);
  await assert.rejects(
    () => toggleFavorite('MED-1', ''),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 401); assert.equal(err.message, 'You must be signed in to use favorites.'); return true; }
  );
});

test('toggleFavorite: true -> false -> true cycle for the same (user, media) pair', async () => {
  const tables = seed([]);

  const first = await toggleFavorite('MED-1', 'teacher@example.com');
  assert.deepEqual(first, { favorited: true });
  assert.equal(tables[CONFIG.SHEETS.FAVORITES].length, 1);

  const second = await toggleFavorite('MED-1', 'teacher@example.com');
  assert.deepEqual(second, { favorited: false });
  assert.equal(tables[CONFIG.SHEETS.FAVORITES].length, 0);

  const third = await toggleFavorite('MED-1', 'teacher@example.com');
  assert.deepEqual(third, { favorited: true });
  assert.equal(tables[CONFIG.SHEETS.FAVORITES].length, 1);
});

test('toggleFavorite: email match is case-insensitive when finding the existing row', async () => {
  const tables = seed([]);
  await toggleFavorite('MED-1', 'Teacher@Example.com');
  const result = await toggleFavorite('MED-1', 'teacher@example.com');
  assert.deepEqual(result, { favorited: false });
  assert.equal(tables[CONFIG.SHEETS.FAVORITES].length, 0);
});

/* -------------------------------- getMyFavorites -------------------------------- */

test('getMyFavorites: anonymous caller -> [] (no throw)', async () => {
  seed([]);
  assert.deepEqual(await getMyFavorites(''), []);
});

test('getMyFavorites: filters by case-insensitive email match, maps to mediaId', async () => {
  seed([
    { favoriteId: 'FAV-1', userEmail: 'Teacher@Example.com', mediaId: 'MED-1', createdDate: TS },
    { favoriteId: 'FAV-2', userEmail: 'other@example.com', mediaId: 'MED-2', createdDate: TS }
  ]);
  const result = await getMyFavorites('teacher@example.com');
  assert.deepEqual(result, ['MED-1']);
});

/* ---------------------------------- getComments ---------------------------------- */

test('getComments: filters by mediaId and sorts newest first', async () => {
  seed([], [
    { commentId: 'CMT-1', mediaId: 'MED-1', userEmail: 'a@x.com', userName: 'a', rating: 5, comment: 'old', createdDate: '2024-01-01T00:00:00.000Z' },
    { commentId: 'CMT-2', mediaId: 'MED-1', userEmail: 'b@x.com', userName: 'b', rating: 4, comment: 'new', createdDate: '2024-06-01T00:00:00.000Z' },
    { commentId: 'CMT-3', mediaId: 'MED-2', userEmail: 'c@x.com', userName: 'c', rating: 3, comment: 'other media', createdDate: '2024-12-01T00:00:00.000Z' }
  ]);
  const result = await getComments('MED-1');
  assert.deepEqual(result.map((c) => c.commentId), ['CMT-2', 'CMT-1']);
});

/* ---------------------------------- addComment ---------------------------------- */

test('addComment: anonymous caller -> exact 401 message', async () => {
  seed([]);
  await assert.rejects(
    () => addComment('MED-1', 'Great resource', 5, ''),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 401); assert.equal(err.message, 'You must be signed in to comment.'); return true; }
  );
});

test('addComment: empty text -> exact 400 message', async () => {
  seed([]);
  await assert.rejects(
    () => addComment('MED-1', '   ', 5, 'teacher@example.com'),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 400); assert.equal(err.message, 'Comment cannot be empty.'); return true; }
  );
});

test('addComment: out-of-range ratings (0 and 7) are silently blanked to \'\', not rejected', async () => {
  seed([]);
  const zero = await addComment('MED-1', 'Nice', 0, 'teacher@example.com');
  assert.equal(zero.rating, '');
  const seven = await addComment('MED-1', 'Nice', 7, 'teacher@example.com');
  assert.equal(seven.rating, '');
});

test('addComment: valid rating (3) is kept, userName derived from email local-part', async () => {
  seed([]);
  const row = await addComment('MED-1', 'Nice', 3, 'teacher@example.com');
  assert.equal(row.rating, 3);
  assert.equal(row.userName, 'teacher');
  assert.match(row.commentId, /^CMT-\d+-\d{1,3}$/);
});

/* --------------------------------- deleteComment --------------------------------- */

test('deleteComment: missing id -> exact 404 message', async () => {
  seed([], []);
  await assert.rejects(
    () => deleteComment('nope', 'teacher@example.com', 'Teacher'),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 404); assert.equal(err.message, 'Comment not found.'); return true; }
  );
});

test('deleteComment: non-author, non-admin -> exact 403 message', async () => {
  seed([], [{ commentId: 'CMT-1', mediaId: 'MED-1', userEmail: 'author@example.com', userName: 'author', rating: 5, comment: 'x', createdDate: TS }]);
  await assert.rejects(
    () => deleteComment('CMT-1', 'someoneelse@example.com', 'Teacher'),
    (err) => { assert.ok(err instanceof ApiError); assert.equal(err.status, 403); assert.equal(err.message, 'You can only delete your own comments.'); return true; }
  );
});

test('deleteComment: author (case-insensitive email match) can delete their own comment', async () => {
  const tables = seed([], [{ commentId: 'CMT-1', mediaId: 'MED-1', userEmail: 'Author@Example.com', userName: 'author', rating: 5, comment: 'x', createdDate: TS }]);
  const result = await deleteComment('CMT-1', 'author@example.com', 'Teacher');
  assert.deepEqual(result, { success: true });
  assert.equal(tables[CONFIG.SHEETS.COMMENTS].length, 0);
});

test('deleteComment: admin can delete another user\'s comment', async () => {
  const tables = seed([], [{ commentId: 'CMT-1', mediaId: 'MED-1', userEmail: 'author@example.com', userName: 'author', rating: 5, comment: 'x', createdDate: TS }]);
  const result = await deleteComment('CMT-1', 'admin@example.com', 'Admin');
  assert.deepEqual(result, { success: true });
  assert.equal(tables[CONFIG.SHEETS.COMMENTS].length, 0);
});
