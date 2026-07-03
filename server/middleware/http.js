/**
 * middleware/http.js
 * ---------------------------------------------------------------------------
 * Express v4 has no built-in async error forwarding, so every async route
 * handler must be wrapped. `errorHandler` is the single place that turns any
 * thrown error (ApiError or otherwise) into a JSON response.
 * ---------------------------------------------------------------------------
 */

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  res.status(err.status || 500).json({ error: err.message || 'Internal error' });
}

module.exports = { wrap, errorHandler };
