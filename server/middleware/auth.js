/**
 * middleware/auth.js
 * ---------------------------------------------------------------------------
 * Node replacement for Session.getActiveUser() + Auth.gs's role guards.
 * The browser sends a Google ID token (Authorization: Bearer <token>)
 * obtained from Google Sign-In; `identify` verifies it and resolves the
 * caller's email. No header is a valid, anonymous request — many routes
 * (like the GAS app) are unguarded.
 * ---------------------------------------------------------------------------
 */

const { OAuth2Client } = require('google-auth-library');
const { CONFIG } = require('../config');
const { ApiError } = require('../services/sheets');
const { getUserRole, hasRole } = require('../services/users');
const { wrap } = require('./http');

let oauthClient;
function getOAuthClient() {
  if (!oauthClient) oauthClient = new OAuth2Client(CONFIG.GOOGLE_CLIENT_ID);
  return oauthClient;
}

const identify = wrap(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const match = /^Bearer (.+)$/.exec(header);
  if (!match) {
    req.email = '';
    return next();
  }

  try {
    const ticket = await getOAuthClient().verifyIdToken({
      idToken: match[1],
      audience: CONFIG.GOOGLE_CLIENT_ID
    });
    req.email = ticket.getPayload().email;
    next();
  } catch (err) {
    next(new ApiError(401, 'Invalid authentication token.'));
  }
});

function requireRole(required) {
  return wrap(async (req, res, next) => {
    const role = await getUserRole(req.email);
    if (!hasRole(role, required)) {
      throw new ApiError(403, 'Permission denied: this action requires the "' + required + '" role.');
    }
    req.role = role;
    next();
  });
}

module.exports = { identify, requireRole };
