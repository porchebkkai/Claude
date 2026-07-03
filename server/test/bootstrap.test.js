const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// Must be set before config.js is first required (by services/sheets or
// server.js below) so CONFIG.GOOGLE_CLIENT_ID picks it up — otherwise the
// assertion below would be comparing undefined to undefined.
process.env.GOOGLE_CLIENT_ID = 'test-client-id';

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
const { CONFIG } = require('../config');

/** Fires a bare GET request against a listening server. */
function get(port, path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ port, path, method: 'GET' }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('GET /api/bootstrap includes settings.googleClientId', async () => {
  const server = app.listen(0);
  try {
    const { port } = server.address();
    const res = await get(port, '/api/bootstrap');
    assert.equal(res.status, 200);
    const body = JSON.parse(res.body);
    assert.equal(body.settings.googleClientId, CONFIG.GOOGLE_CLIENT_ID);
    assert.ok(body.user.role, 'expected a role to be present');
  } finally {
    server.close();
  }
});
