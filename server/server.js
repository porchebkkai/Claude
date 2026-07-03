/**
 * server.js
 * ---------------------------------------------------------------------------
 * Express shell replacing Code.gs's doGet()/Web App entry point. Front-end
 * API surface only (no HTML templating) — the SPA is served separately.
 * ---------------------------------------------------------------------------
 */

const path = require('node:path');
const express = require('express');
const cors = require('cors');
const { CONFIG, assertGoogleClientId } = require('./config');
const { identify } = require('./middleware/auth');
const { errorHandler } = require('./middleware/http');
const bootstrapRoutes = require('./routes/bootstrap');
const usersRoutes = require('./routes/users');
const uploadRoutes = require('./routes/upload');
const mediaRoutes = require('./routes/media');
const categoriesRoutes = require('./routes/categories');
const engagementRoutes = require('./routes/engagement');
const dashboardRoutes = require('./routes/dashboard');
const canvaRoutes = require('./routes/canva');

const app = express();

// Static SPA shell (index.html/styles.css/app.js). No catch-all fallback: the
// app uses hash routing, so every page URL is really "/" — a wildcard route
// here would turn typo'd /api paths into HTML 200s instead of 404s.
app.use(express.static(path.join(__dirname, 'public')));

app.use(cors());
app.use(identify);

// Mounted ahead of the global 5mb JSON parser below: upload.js applies its
// own 70mb parser route-level, and a request matched here never reaches the
// global parser, so large file payloads aren't rejected at 5mb first.
app.use('/api/upload', uploadRoutes);

app.use(express.json({ limit: '5mb' }));

// A POST without a JSON Content-Type leaves req.body undefined, which crashes
// route handlers that read it (req.body.foo) with a TypeError -> 500 instead
// of a clean 400. Normalise to {} so validation further down the chain can
// produce the right error.
app.use((req, res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});

app.use('/api/bootstrap', bootstrapRoutes);
app.use('/api/users', usersRoutes);

app.use('/api/media', mediaRoutes);
app.use('/api', categoriesRoutes);
app.use('/api', engagementRoutes);
app.use('/api', dashboardRoutes);
app.use('/api/canva', canvaRoutes);

app.use(errorHandler);

if (require.main === module) {
  assertGoogleClientId();
  app.listen(CONFIG.PORT, () => console.log(`Server listening on port ${CONFIG.PORT}`));
}

module.exports = app;
