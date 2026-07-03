/**
 * routes/media.js
 * ---------------------------------------------------------------------------
 * Media CRUD + search + analytics endpoints (Node port of the client-callable
 * functions in MediaService.gs). Route order matters: /search must be
 * registered before /:id, or 'search' would be parsed as a media ID.
 * ---------------------------------------------------------------------------
 */

const { Router } = require('express');
const { wrap } = require('../middleware/http');
const { requireRole } = require('../middleware/auth');
const {
  saveMediaData,
  getMediaList,
  searchMedia,
  getMediaById,
  updateMedia,
  deleteMedia,
  incrementViewCount,
  recordDownload
} = require('../services/media');

const router = Router();

router.get('/', wrap(async (req, res) => {
  res.json(await getMediaList(req.query));
}));

router.get('/search', wrap(async (req, res) => {
  res.json(await searchMedia(req.query));
}));

router.get('/:id', wrap(async (req, res) => {
  res.json(await getMediaById(req.params.id));
}));

router.post('/', requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await saveMediaData(req.body, req.email));
}));

router.put('/:id', requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await updateMedia(req.params.id, req.body));
}));

router.delete('/:id', requireRole('Admin'), wrap(async (req, res) => {
  res.json(await deleteMedia(req.params.id));
}));

router.post('/:id/view', wrap(async (req, res) => {
  res.json(await incrementViewCount(req.params.id));
}));

router.post('/:id/download', requireRole('Viewer'), wrap(async (req, res) => {
  res.json(await recordDownload(req.params.id, req.body.action, req.email));
}));

module.exports = router;
