/**
 * routes/upload.js
 * ---------------------------------------------------------------------------
 * File upload endpoint (Node port of DriveService.gs's uploadFile()).
 * The global JSON parser in server.js is capped at 5mb; base64 file payloads
 * need more room, so a 70mb parser is applied on this route only.
 * ---------------------------------------------------------------------------
 */

const { Router } = require('express');
const express = require('express');
const { wrap } = require('../middleware/http');
const { requireRole } = require('../middleware/auth');
const { uploadFile } = require('../services/drive');

const router = Router();

router.post('/', express.json({ limit: '70mb' }), requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await uploadFile(req.body));
}));

module.exports = router;
