/**
 * services/engagement.js
 * ---------------------------------------------------------------------------
 * Node port of Engagement.gs: Favorites (bookmarks) and Comments / Reviews.
 * Favorites are per-user toggles stored one row per (user, media) pair.
 * Comments support an optional 1-5 star rating alongside free text.
 * ---------------------------------------------------------------------------
 */

const { CONFIG } = require('../config');
const { ApiError, generateId, withLock, readAll, findById, deleteRow, append } = require('./sheets');

const FAVORITES = CONFIG.SHEETS.FAVORITES;
const COMMENTS = CONFIG.SHEETS.COMMENTS;

const lower = (s) => String(s || '').toLowerCase();

/* ------------------------------ Favorites ------------------------------- */

/**
 * Toggles a favorite for the given user.
 * @param {string} mediaId Media ID.
 * @param {string} userEmail Caller's email.
 * @return {Promise<Object>} { favorited: boolean }
 */
async function toggleFavorite(mediaId, userEmail) {
  if (!userEmail) throw new ApiError(401, 'You must be signed in to use favorites.');

  return withLock(async () => {
    const rows = await readAll(FAVORITES);
    const existing = rows.find((f) => f.mediaId === mediaId && lower(f.userEmail) === lower(userEmail));

    if (existing) {
      await deleteRow(FAVORITES, existing._row);
      return { favorited: false };
    }
    const row = {
      favoriteId: generateId('FAV'),
      userEmail,
      mediaId,
      createdDate: new Date().toISOString()
    };
    await append(FAVORITES, row.favoriteId, row);
    return { favorited: true };
  });
}

/**
 * Returns the set of media IDs the given user has favorited.
 * @param {string} userEmail Caller's email.
 * @return {Promise<string[]>}
 */
async function getMyFavorites(userEmail) {
  if (!userEmail) return [];
  const rows = await readAll(FAVORITES);
  return rows
    .filter((f) => lower(f.userEmail) === lower(userEmail))
    .map((f) => f.mediaId);
}

/* ------------------------------- Comments ------------------------------- */

/**
 * Returns all comments for a media item, newest first.
 * @param {string} mediaId Media ID.
 * @return {Promise<Object[]>}
 */
async function getComments(mediaId) {
  const rows = await readAll(COMMENTS);
  return rows
    .filter((c) => c.mediaId === mediaId)
    .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
}

/**
 * Adds a comment / review.
 * @param {string} mediaId Media ID.
 * @param {string} text Comment text.
 * @param {number} [rating] Optional 1-5 rating.
 * @param {string} userEmail Caller's email.
 * @return {Promise<Object>} Saved comment.
 */
async function addComment(mediaId, text, rating, userEmail) {
  if (!userEmail) throw new ApiError(401, 'You must be signed in to comment.');
  text = String(text || '').trim();
  if (!text) throw new ApiError(400, 'Comment cannot be empty.');

  let r = parseInt(rating, 10);
  if (isNaN(r) || r < 1 || r > 5) r = '';

  return withLock(async () => {
    const row = {
      commentId: generateId('CMT'),
      mediaId,
      userEmail,
      userName: userEmail.split('@')[0],
      rating: r,
      comment: text,
      createdDate: new Date().toISOString()
    };
    await append(COMMENTS, row.commentId, row);
    return row;
  });
}

/**
 * Deletes a comment. The author may delete their own; Admins may delete any.
 * @param {string} commentId Comment ID.
 * @param {string} userEmail Caller's email.
 * @param {string} role Caller's resolved role.
 * @return {Promise<Object>} { success: true }
 */
async function deleteComment(commentId, userEmail, role) {
  return withLock(async () => {
    const found = await findById(COMMENTS, commentId);
    if (!found) throw new ApiError(404, 'Comment not found.');

    if (!(lower(found.userEmail) === lower(userEmail) || role === 'Admin')) {
      throw new ApiError(403, 'You can only delete your own comments.');
    }
    await deleteRow(COMMENTS, found._row);
    return { success: true };
  });
}

module.exports = { toggleFavorite, getMyFavorites, getComments, addComment, deleteComment };
