const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG, assertGoogleClientId } = require('../config');

test('assertGoogleClientId: throws a clear error when GOOGLE_CLIENT_ID is unset', () => {
  const original = CONFIG.GOOGLE_CLIENT_ID;
  CONFIG.GOOGLE_CLIENT_ID = '';
  try {
    assert.throws(() => assertGoogleClientId(), /GOOGLE_CLIENT_ID must be set/);
  } finally {
    CONFIG.GOOGLE_CLIENT_ID = original;
  }
});

test('assertGoogleClientId: does not throw when GOOGLE_CLIENT_ID is set', () => {
  const original = CONFIG.GOOGLE_CLIENT_ID;
  CONFIG.GOOGLE_CLIENT_ID = 'some-client-id.apps.googleusercontent.com';
  try {
    assert.doesNotThrow(() => assertGoogleClientId());
  } finally {
    CONFIG.GOOGLE_CLIENT_ID = original;
  }
});
