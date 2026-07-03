const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG } = require('../config');
const { ApiError, _setClientForTests } = require('../services/sheets');
const { getUserRole, setUserRole, invalidate } = require('../services/users');
const { requireRole } = require('../middleware/auth');

const ADMIN_EMAIL = CONFIG.ADMIN_EMAILS[0];

/** Stubs the Users sheet with the given payload rows and clears the cache. */
function stubUsers(payloads) {
  invalidate();
  _setClientForTests({
    spreadsheets: {
      values: {
        get: async () => ({
          data: { values: payloads.map((p, i) => [`row-${i}`, '2024-01-01T00:00:00.000Z', JSON.stringify(p)]) }
        })
      }
    }
  });
}

test('getUserRole: domain restriction wins over admin bootstrap (exact code order)', async () => {
  stubUsers([]);
  const original = CONFIG.RESTRICT_TO_DOMAIN;
  CONFIG.RESTRICT_TO_DOMAIN = true;
  try {
    assert.equal(await getUserRole(ADMIN_EMAIL), 'Viewer');
  } finally {
    CONFIG.RESTRICT_TO_DOMAIN = original;
  }
});

test('getUserRole: admin email in any case -> Admin', async () => {
  stubUsers([]);
  assert.equal(await getUserRole(ADMIN_EMAIL.toUpperCase()), 'Admin');
});

test('getUserRole: unknown non-empty email -> DEFAULT_ROLE (Teacher)', async () => {
  stubUsers([]);
  assert.equal(await getUserRole('someone@example.com'), 'Teacher');
});

test('getUserRole: empty email -> Viewer', async () => {
  stubUsers([]);
  assert.equal(await getUserRole(''), 'Viewer');
});

test('getUserRole: provisioned role from Users sheet is honored (case-insensitive match)', async () => {
  stubUsers([{ email: 'teacher@example.com', displayName: 'T', role: 'Admin', addedDate: '2024-01-01T00:00:00.000Z' }]);
  assert.equal(await getUserRole('Teacher@Example.com'), 'Admin');
});

test('requireRole: anonymous request against Admin guard gets exact 403 message', async () => {
  stubUsers([]);
  const req = { email: '' };
  let forwarded;
  await requireRole('Admin')(req, {}, (err) => { forwarded = err; });

  assert.ok(forwarded instanceof ApiError);
  assert.equal(forwarded.status, 403);
  assert.equal(forwarded.message, 'Permission denied: this action requires the "Admin" role.');
});

test('requireRole: Viewer guard passes anonymous requests through', async () => {
  stubUsers([]);
  const req = { email: '' };
  let nextCalledCleanly = false;
  await requireRole('Viewer')(req, {}, (err) => { nextCalledCleanly = !err; });

  assert.equal(nextCalledCleanly, true);
  assert.equal(req.role, 'Viewer');
});

test('setUserRole: unknown role rejects with ApiError 400 and exact message', async () => {
  stubUsers([]);
  await assert.rejects(
    () => setUserRole('someone@example.com', 'SuperAdmin'),
    (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 400);
      assert.equal(err.message, 'Unknown role: SuperAdmin');
      return true;
    }
  );
});
