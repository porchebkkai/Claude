/**
 * routes/dashboard.js
 * ---------------------------------------------------------------------------
 * Dashboard aggregations + CSV/PDF export-import endpoints (Node port of the
 * client-callable functions in Dashboard.gs / ImportExport.gs).
 * ---------------------------------------------------------------------------
 */

const { Router } = require('express');
const { wrap } = require('../middleware/http');
const { requireRole } = require('../middleware/auth');
const { getDashboardData } = require('../services/dashboard');
const { exportMediaCsv, importMediaCsv, generateReportPdf } = require('../services/importexport');

const router = Router();

router.get('/dashboard', requireRole('Viewer'), wrap(async (req, res) => {
  res.json(await getDashboardData());
}));

router.get('/export/csv', requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await exportMediaCsv());
}));

router.post('/import/csv', requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await importMediaCsv(req.body.csv, req.email));
}));

router.get('/export/pdf', requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await generateReportPdf());
}));

module.exports = router;
