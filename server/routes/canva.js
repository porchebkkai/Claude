/**
 * routes/canva.js
 * ---------------------------------------------------------------------------
 * Canva thumbnail lookup endpoint (Node port of the client-callable function
 * in CanvaService.gs). Always returns HTTP 200 with a { success, ... } body
 * from the service — the only non-200 this route can produce is requireRole's
 * 403.
 * ---------------------------------------------------------------------------
 */

const { Router } = require('express');
const { wrap } = require('../middleware/http');
const { requireRole } = require('../middleware/auth');
const { fetchCanvaThumbnail } = require('../services/canva');

const router = Router();

router.post('/thumbnail', requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await fetchCanvaThumbnail(req.body.url));
}));

module.exports = router;
