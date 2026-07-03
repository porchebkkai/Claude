/**
 * routes/users.js
 * ---------------------------------------------------------------------------
 * Admin-only user provisioning endpoints (Node port of Auth.gs's
 * listUsers()/setUserRole()).
 * ---------------------------------------------------------------------------
 */

const { Router } = require('express');
const { wrap } = require('../middleware/http');
const { requireRole } = require('../middleware/auth');
const { listUsers, setUserRole } = require('../services/users');

const router = Router();

router.get('/', requireRole('Admin'), wrap(async (req, res) => {
  res.json(await listUsers());
}));

router.put('/:email/role', requireRole('Admin'), wrap(async (req, res) => {
  // Express 4 already URL-decodes route params — decoding again here was a
  // no-op for normal emails but threw URIError (-> 500) on a literal "%".
  res.json(await setUserRole(req.params.email, req.body.role));
}));

module.exports = router;
