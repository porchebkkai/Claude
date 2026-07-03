/**
 * services/importexport.js
 * ---------------------------------------------------------------------------
 * Node port of ImportExport.gs: data portability and reporting.
 *
 *   - exportMediaCsv()        -> CSV string (Excel-compatible) for download.
 *   - importMediaCsv(csv)     -> bulk-append validated rows from a CSV string.
 *   - generateReportPdf()     -> base64 PDF of a statistics summary.
 *
 * generateReportPdf() differs structurally from the GAS version (which
 * converts an HTML blob to PDF via Utilities.newBlob) since there is no
 * equivalent conversion here; it is built directly with pdfkit instead,
 * content-equivalent to the GAS report.
 * ---------------------------------------------------------------------------
 */

const PDFDocument = require('pdfkit');
const { CONFIG } = require('../config');
const { ApiError, readAll } = require('./sheets');
const { saveMediaData } = require('./media');
const { getDashboardData } = require('./dashboard');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad(n) { return String(n).padStart(2, '0'); }

/** Escapes a single CSV field. Exact port of csvEscape_. */
function csvEscape(v) {
  let s = (v == null) ? '' : String(v);
  if (/[",\r\n]/.test(s)) {
    s = '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

/**
 * Minimal RFC-4180 CSV parser that handles quoted fields and embedded commas.
 * Exact port of parseCsv_.
 * @param {string} text CSV text.
 * @return {string[][]}
 */
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  text = String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else field += ch;
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/** Exact port of escapeHtml_: does NOT escape quotes. */
function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** GAS Utilities.formatDate(new Date(), tz, 'yyyyMMdd_HHmm'). */
function dateStamp() {
  const d = new Date();
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
}

/** GAS Utilities.formatDate(date, tz, 'dd MMM yyyy HH:mm'). */
function formatReportTimestamp(date) {
  return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Exports the entire MediaDatabase as CSV text.
 * @return {Promise<Object>} { fileName, mimeType, content (CSV string) }
 */
async function exportMediaCsv() {
  const media = await readAll(CONFIG.SHEETS.MEDIA);
  const rows = [CONFIG.MEDIA_HEADERS, ...media.map((m) => CONFIG.MEDIA_COLUMNS.map((f) => m[f]))];
  const csv = rows.map((r) => r.map(csvEscape).join(',')).join('\r\n');

  return {
    fileName: 'IqraLibrary_Media_' + dateStamp() + '.csv',
    mimeType: 'text/csv',
    content: csv
  };
}

/**
 * Imports media rows from CSV text. The header row is matched by name
 * against CONFIG.MEDIA_HEADERS; unknown columns are ignored. Each row is
 * validated via saveMediaData.
 * @param {string} csv Raw CSV text.
 * @param {string} userEmail Caller's email, attributed to created rows.
 * @return {Promise<Object>} { imported, skipped, errors }
 */
async function importMediaCsv(csv, userEmail) {
  if (!csv) throw new ApiError(400, 'No CSV content provided.');

  const matrix = parseCsv(csv);
  if (matrix.length < 2) throw new ApiError(400, 'CSV has no data rows.');

  const header = matrix[0].map((h) => String(h).trim());
  // Map each MEDIA header to its column index in the uploaded file.
  const colIndex = {};
  CONFIG.MEDIA_HEADERS.forEach((h, i) => {
    const idx = header.indexOf(h);
    if (idx !== -1) colIndex[CONFIG.MEDIA_COLUMNS[i]] = idx;
  });

  let imported = 0, skipped = 0;
  const errors = [];

  for (let r = 1; r < matrix.length; r++) {
    const line = matrix[r];
    if (!line || line.join('').trim() === '') { skipped++; continue; }

    const record = {};
    CONFIG.MEDIA_COLUMNS.forEach((field) => {
      if (colIndex[field] !== undefined) record[field] = line[colIndex[field]];
    });

    try {
      await saveMediaData(record, userEmail);
      imported++;
    } catch (err) {
      skipped++;
      errors.push('Row ' + (r + 1) + ': ' + err.message);
    }
  }

  return { imported, skipped, errors };
}

/** Draws a two-column [label, count] table starting at the given y; returns the new y. */
function drawSeriesTable(doc, title, series) {
  doc.fontSize(14).fillColor('#2563eb').text(title);
  doc.fontSize(11).fillColor('#1f2937');
  for (let i = 0; i < series.labels.length; i++) {
    doc.text(`${series.labels[i]}: ${series.values[i]}`);
  }
  doc.moveDown();
}

/**
 * Generates a PDF statistics report and returns it base64-encoded.
 * @return {Promise<Object>} { fileName, mimeType, base64 }
 */
async function generateReportPdf() {
  const data = await getDashboardData();
  const when = formatReportTimestamp(new Date());

  const doc = new PDFDocument({ margin: 40 });
  const chunks = [];
  const done = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  doc.fontSize(20).fillColor('#1d4ed8').text(CONFIG.SCHOOL_NAME);
  doc.fontSize(11).fillColor('#6b7280').text('Digital Library — Statistical Report · Generated ' + when);
  doc.moveDown();

  doc.fontSize(12).fillColor('#1f2937');
  doc.text(`Total Media: ${data.totals.media}    Total Views: ${data.totals.views}    ` +
    `Total Downloads: ${data.totals.downloads}    Departments: ${data.totals.departments}`);
  doc.moveDown();

  drawSeriesTable(doc, 'Media by Type', data.byType);
  drawSeriesTable(doc, 'Media by Department', data.byDepartment);

  doc.fontSize(14).fillColor('#2563eb').text('Most Viewed');
  doc.fontSize(11).fillColor('#1f2937');
  data.topViewed.forEach((m) => {
    // pdfkit's .text() draws raw text, not HTML — escaping here would render
    // literal "&amp;" etc. instead of the actual character.
    doc.text(`${m.title} — ${m.mediaType} — ${Number(m.viewCount) || 0} views`);
  });

  doc.end();
  const buffer = await done;

  return {
    fileName: 'IqraLibrary_Report_' + dateStamp() + '.pdf',
    mimeType: 'application/pdf',
    base64: buffer.toString('base64')
  };
}

module.exports = {
  csvEscape,
  parseCsv,
  dateStamp,
  formatReportTimestamp,
  escapeHtml,
  exportMediaCsv,
  importMediaCsv,
  generateReportPdf
};
