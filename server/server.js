process.env.TZ = process.env.APP_TZ || 'Asia/Bangkok';

/**
 * server.js
 * ---------------------------------------------------------------------------
 * Express shell replacing Code.gs's doGet()/Web App entry point. Front-end
 * API surface only (no HTML templating) — the SPA is served separately.
 * ---------------------------------------------------------------------------
 */

const express = require('express');
const cors = require('cors');
const { CONFIG } = require('./config');
const { identify } = require('./middleware/auth');
const { errorHandler } = require('./middleware/http');
const bootstrapRoutes = require('./routes/bootstrap');
const usersRoutes = require('./routes/users');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(identify);

app.use('/api/bootstrap', bootstrapRoutes);
app.use('/api/users', usersRoutes);

// --- Later tasks mount additional route modules here (media, categories, favorites, etc.) ---

app.use(errorHandler);

if (require.main === module) {
  app.listen(CONFIG.PORT, () => console.log(`Server listening on port ${CONFIG.PORT}`));
}

module.exports = app;
