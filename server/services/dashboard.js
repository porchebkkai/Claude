/**
 * services/dashboard.js
 * ---------------------------------------------------------------------------
 * Node port of Dashboard.gs: aggregations for the Dashboard and Statistical
 * Reports pages. Pure/testable — the route applies requireRole, not this
 * module (same pattern as services/media.js).
 * ---------------------------------------------------------------------------
 */

const { CONFIG } = require('../config');
const { readAll } = require('./sheets');
const { toTransport } = require('./media');

/** Converts a {label: count} map into Chart.js-friendly { labels, values }. */
function toSeries(map) {
  const labels = Object.keys(map);
  return { labels, values: labels.map((k) => map[k]) };
}

/** Sort comparator: newest upload first. */
function byUploadDateDesc(a, b) {
  return new Date(b.uploadDate) - new Date(a.uploadDate);
}

/**
 * Builds a monthly upload count series for the last N months.
 * @param {Object[]} media Media records.
 * @param {number} months How many months back.
 * @return {{labels: string[], values: number[]}}
 */
function buildMonthlySeries(media, months) {
  const now = new Date();
  const buckets = [];
  const index = {};

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    const label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    index[key] = buckets.length;
    buckets.push({ label, value: 0 });
  }

  media.forEach((m) => {
    if (!m.uploadDate) return;
    const d = new Date(m.uploadDate);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    if (index[key] !== undefined) buckets[index[key]].value++;
  });

  return {
    labels: buckets.map((b) => b.label),
    values: buckets.map((b) => b.value)
  };
}

/**
 * Computes dashboard metrics.
 * @return {Promise<Object>} Aggregated statistics.
 */
async function getDashboardData() {
  const rawMedia = await readAll(CONFIG.SHEETS.MEDIA);
  const media = rawMedia.map(toTransport);
  const downloads = await readAll(CONFIG.SHEETS.DOWNLOADS);

  // --- Totals -------------------------------------------------------------
  const totalMedia = media.length;
  const totalViews = media.reduce((sum, m) => sum + (Number(m.viewCount) || 0), 0);
  const totalDownloads = downloads.filter((d) => d.action === 'download').length;

  // --- Counts by type -------------------------------------------------------
  const byType = {};
  CONFIG.MEDIA_TYPES.forEach((t) => { byType[t] = 0; });
  media.forEach((m) => {
    if (byType[m.mediaType] === undefined) byType[m.mediaType] = 0;
    byType[m.mediaType]++;
  });

  // --- Counts by department --------------------------------------------------
  const byDept = {};
  media.forEach((m) => {
    const d = m.department || 'Uncategorised';
    byDept[d] = (byDept[d] || 0) + 1;
  });

  // --- Counts by status -----------------------------------------------------
  const byStatus = {};
  CONFIG.STATUS_OPTIONS.forEach((s) => { byStatus[s] = 0; });
  media.forEach((m) => {
    if (byStatus[m.status] === undefined) byStatus[m.status] = 0;
    byStatus[m.status]++;
  });

  // --- Uploads over the last 6 months ----------------------------------------
  const uploadsByMonth = buildMonthlySeries(media, 6);

  // --- Top viewed media -------------------------------------------------------
  const topViewed = media.slice().sort((a, b) => (Number(b.viewCount) || 0) - (Number(a.viewCount) || 0)).slice(0, 5);

  // --- Recent uploads ----------------------------------------------------------
  const recent = media.slice().sort(byUploadDateDesc).slice(0, 5);

  return {
    totals: {
      media: totalMedia,
      views: totalViews,
      downloads: totalDownloads,
      departments: Object.keys(byDept).length
    },
    byType: toSeries(byType),
    byDepartment: toSeries(byDept),
    byStatus: toSeries(byStatus),
    uploadsByMonth,
    topViewed,
    recent
  };
}

module.exports = { getDashboardData };
