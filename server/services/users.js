/**
 * services/users.js
 * ---------------------------------------------------------------------------
 * Node port of the role-resolution and Users-sheet CRUD half of Auth.gs.
 * (requireRole itself lives in middleware/auth.js since it needs req/res.)
 * ---------------------------------------------------------------------------
 */

const { CONFIG } = require('../config');
const { ApiError, readAll, append, updateById, withLock } = require('./sheets');

const USERS_TAB = CONFIG.SHEETS.USERS;
const CACHE_TTL_MS = 60 * 1000;

let cache = { users: null, expires: 0 };

async function loadUsers() {
  if (cache.users && cache.expires > Date.now()) return cache.users;
  const users = await readAll(USERS_TAB);
  cache = { users, expires: Date.now() + CACHE_TTL_MS };
  return users;
}

function invalidate() {
  cache = { users: null, expires: 0 };
}

async function findUser(email) {
  const target = String(email || '').toLowerCase();
  const users = await loadUsers();
  return users.find((u) => String(u.email || '').toLowerCase() === target) || null;
}

/**
 * Resolves the role for an email address. Mirrors Auth.gs getUserRole()
 * step-for-step, including the domain check running before the admin check.
 * @param {string} email
 * @return {Promise<string>} 'Admin' | 'Teacher' | 'Viewer'
 */
async function getUserRole(email) {
  email = String(email || '').toLowerCase();

  if (CONFIG.RESTRICT_TO_DOMAIN && email && !email.endsWith('@' + CONFIG.SCHOOL_DOMAIN.toLowerCase())) {
    return 'Viewer';
  }

  if (CONFIG.ADMIN_EMAILS.map((e) => String(e).toLowerCase()).indexOf(email) !== -1) {
    return 'Admin';
  }

  const user = await findUser(email);
  if (user && user.role) return user.role;

  if (email) return CONFIG.DEFAULT_ROLE;

  return 'Viewer';
}

function hasRole(role, required) {
  return (CONFIG.ROLES[role] || 0) >= (CONFIG.ROLES[required] || 0);
}

async function listUsers() {
  const users = await loadUsers();
  return users.map((u) => ({
    email: u.email,
    displayName: u.displayName,
    role: u.role,
    addedDate: u.addedDate,
    _row: u._row
  }));
}

async function upsertUser(email, displayName, role) {
  return withLock(async () => {
    const existing = await findUser(email);
    if (existing) {
      await updateById(USERS_TAB, email.toLowerCase(), {
        email,
        displayName: displayName || existing.displayName,
        role: role || existing.role,
        addedDate: existing.addedDate
      });
    } else {
      await append(USERS_TAB, email.toLowerCase(), {
        email,
        displayName: displayName || '',
        role: role || CONFIG.DEFAULT_ROLE,
        addedDate: new Date().toISOString()
      });
    }
    invalidate();
    return { email, displayName, role };
  });
}

async function setUserRole(email, role) {
  if (!CONFIG.ROLES[role]) throw new ApiError(400, 'Unknown role: ' + role);
  return upsertUser(email, '', role);
}

module.exports = { getUserRole, hasRole, listUsers, findUser, upsertUser, setUserRole, invalidate };
