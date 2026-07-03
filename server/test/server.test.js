const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { _setClientForTests } = require('../services/sheets');

// Stub the Sheets client before requiring the app so every service that
// touches Sheets (role lookup, download logging) hits this fake instead of
// making a real network call.
_setClientForTests({
  spreadsheets: {
    values: {
      get: async () => ({ data: { values: [] } }),
      append: async () => ({})
    }
  }
});

const app = require('../server');

/** Fires a bare HTTP request (no Content-Type) against a listening server. */
function rawPost(port, path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ port, path, method: 'POST' }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('POST with no body/Content-Type does not 500 (req.body defaults to {})', async () => {
  const server = app.listen(0);
  try {
    const { port } = server.address();
    // Anonymous request resolves to the 'Viewer' role, which satisfies this
    // route's requireRole('Viewer') guard, so it reaches the handler that
    // reads req.body.action — previously a TypeError -> 500 when body-less.
    const res = await rawPost(port, '/api/media/some-id/download');
    assert.equal(res.status, 200);
    assert.deepEqual(JSON.parse(res.body), { success: true });
  } finally {
    server.close();
  }
});
