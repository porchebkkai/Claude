const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fetchCanvaThumbnail } = require('../services/canva');

/* -------------------------------- fetchCanvaThumbnail -------------------------------- */

test('fetchCanvaThumbnail: non-Canva URL is rejected without touching fetch', async () => {
  const originalFetch = global.fetch;
  global.fetch = () => { throw new Error('fetch should not be called'); };
  try {
    const result = await fetchCanvaThumbnail('https://example.com/not-canva');
    assert.deepEqual(result, { success: false, error: 'Not a Canva design URL' });
  } finally {
    global.fetch = originalFetch;
  }
});

test('fetchCanvaThumbnail: valid Canva URL + 200 response with thumbnail_url -> success', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({
    status: 200,
    text: async () => JSON.stringify({ thumbnail_url: 'https://canva-cdn.example.com/thumb.png' })
  });
  try {
    const result = await fetchCanvaThumbnail('https://www.canva.com/design/ABC123xyz/edit');
    assert.deepEqual(result, { success: true, thumbnailUrl: 'https://canva-cdn.example.com/thumb.png' });
  } finally {
    global.fetch = originalFetch;
  }
});

test('fetchCanvaThumbnail: non-2xx response -> HTTP status + body error', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({
    status: 404,
    text: async () => 'Not Found'
  });
  try {
    const result = await fetchCanvaThumbnail('https://www.canva.com/design/ABC123xyz/edit');
    assert.deepEqual(result, { success: false, error: 'HTTP 404: Not Found' });
  } finally {
    global.fetch = originalFetch;
  }
});

test('fetchCanvaThumbnail: fetch throws -> error message surfaced', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => { throw new Error('network unreachable'); };
  try {
    const result = await fetchCanvaThumbnail('https://www.canva.com/design/ABC123xyz/edit');
    assert.deepEqual(result, { success: false, error: 'network unreachable' });
  } finally {
    global.fetch = originalFetch;
  }
});

test('fetchCanvaThumbnail: 2xx response with malformed JSON body -> falls into catch, not a throw', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({
    status: 200,
    text: async () => 'not json'
  });
  try {
    const result = await fetchCanvaThumbnail('https://www.canva.com/design/ABC123xyz/edit');
    assert.equal(result.success, false);
    assert.ok(result.error.length > 0);
  } finally {
    global.fetch = originalFetch;
  }
});
