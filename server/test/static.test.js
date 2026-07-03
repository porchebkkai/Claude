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

/** Fires an HTTP request against a listening server, resolving status/headers/body. */
function request(port, path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ port, path, method: options.method || 'GET' }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    if (options.body) {
      req.setHeader('Content-Type', 'application/json');
      req.write(options.body);
    }
    req.end();
  });
}

test('static SPA shell is served', async () => {
  const server = app.listen(0);
  try {
    const { port } = server.address();

    const index = await request(port, '/');
    assert.equal(index.status, 200);
    assert.match(index.headers['content-type'], /text\/html/);
    for (const id of ['page-dashboard', 'page-repository', 'page-upload', 'page-categories', 'page-reports', 'page-settings']) {
      assert.match(index.body, new RegExp(`id="${id}"`));
    }
    assert.match(index.body, /คลังสื่อการสอน/);
    assert.ok(!index.body.includes('<?'), 'no GAS scriptlets should leak into the static shell');
    assert.match(index.body, /id="m-thumb"/);

    const css = await request(port, '/styles.css');
    assert.equal(css.status, 200);

    const js = await request(port, '/app.js');
    assert.equal(js.status, 200);

    // Route order intact: an API route still works after the static mount.
    const download = await request(port, '/api/media/some-id/download', { method: 'POST', body: '{}' });
    assert.equal(download.status, 200);
    assert.deepEqual(JSON.parse(download.body), { success: true });
  } finally {
    server.close();
  }
});
