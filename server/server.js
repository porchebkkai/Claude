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
const uploadRoutes = require('./routes/upload');
const mediaRoutes = require('./routes/media');
const categoriesRoutes = require('./routes/categories');
const engagementRoutes = require('./routes/engagement');
const dashboardRoutes = require('./routes/dashboard');
const canvaRoutes = require('./routes/canva');

const app = express();

app.use(cors());
app.use(identify);

// Mounted ahead of the global 5mb JSON parser below: upload.js applies its
// own 70mb parser route-level, and a request matched here never reaches the
// global parser, so large file payloads aren't rejected at 5mb first.
app.use('/api/upload', uploadRoutes);

app.use(express.json({ limit: '5mb' }));

app.use('/api/bootstrap', bootstrapRoutes);
app.use('/api/users', usersRoutes);

app.use('/api/media', mediaRoutes);
app.use('/api', categoriesRoutes);
app.use('/api', engagementRoutes);
app.use('/api', dashboardRoutes);
app.use('/api/canva', canvaRoutes);

app.use(errorHandler);

if (require.main === module) {
  app.listen(CONFIG.PORT, () => console.log(`Server listening on port ${CONFIG.PORT}`));
}

module.exports = app;
