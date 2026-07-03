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
  const email = decodeURIComponent(req.params.email);
  res.json(await setUserRole(email, req.body.role));
}));

module.exports = router;
