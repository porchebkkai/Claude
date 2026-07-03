/**
 * routes/engagement.js
 * ---------------------------------------------------------------------------
 * Favorites + Comments endpoints (Node port of the client-callable functions
 * in Engagement.gs). Mounted directly at '/api' in server.js since its routes
 * span three different prefixes (favorites, media/:id/comments, comments) —
 * none of them collide with routes/media.js's own routes (which only match
 * single-segment paths under /api/media).
 * ---------------------------------------------------------------------------
 */

const { Router } = require('express');
const { wrap } = require('../middleware/http');
const { getUserRole } = require('../services/users');
const { toggleFavorite, getMyFavorites, getComments, addComment, deleteComment } = require('../services/engagement');

const router = Router();

router.post('/favorites/toggle', wrap(async (req, res) => {
  res.json(await toggleFavorite(req.body.mediaId, req.email));
}));

router.get('/favorites', wrap(async (req, res) => {
  res.json(await getMyFavorites(req.email));
}));

router.get('/media/:id/comments', wrap(async (req, res) => {
  res.json(await getComments(req.params.id));
}));

router.post('/media/:id/comments', wrap(async (req, res) => {
  res.json(await addComment(req.params.id, req.body.text, req.body.rating, req.email));
}));

router.delete('/comments/:id', wrap(async (req, res) => {
  const role = await getUserRole(req.email);
  res.json(await deleteComment(req.params.id, req.email, role));
}));

module.exports = router;
