/**
 * services/sheets.js
 * ---------------------------------------------------------------------------
 * 3-column JSON document store over Google Sheets, replacing the GAS
 * Database.gs layer. Each tab (MediaDatabase, Categories, Favorites,
 * Comments, Downloads, Users) has the layout:
 *   A = id, B = ISO write timestamp, C = json_payload (stringified object)
 * Row 1 is the header row (`id | timestamp | json_payload`); data starts at
 * row 2. This is the only module that talks to the Sheets API directly.
 * ---------------------------------------------------------------------------
 */

const { GoogleAuth } = require('google-auth-library');
const { sheets } = require('@googleapis/sheets');
const { CONFIG } = require('../config');

/** Thrown by this module (and reused by every later service) for API-facing errors. */
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Generates a unique, prefixed, time-ordered ID, e.g. "MED-1718000000000-481".
 * @param {string} prefix
 * @return {string}
 */
function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

// ponytail: global lock like LockService; per-tab locks if throughput matters
let lockQueue = Promise.resolve();
function withLock(fn) {
  const run = lockQueue.then(() => fn());
  lockQueue = run.catch(() => {});
  return run;
}

/* ------------------------------- Auth / client ------------------------------- */

let authClient;
/** Shared GoogleAuth instance, exported so DriveService can reuse it. */
function getAuth() {
  if (!authClient) {
    authClient = new GoogleAuth({
      scopes: [
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/drive'
      ]
    });
  }
  return authClient;
}

let sheetsClient;
function getClient() {
  if (!sheetsClient) {
    sheetsClient = sheets({ version: 'v4', auth: getAuth() });
  }
  return sheetsClient;
}

/** Test-only hook: swap in a stubbed client so no real API calls are made. */
function _setClientForTests(fake) {
  sheetsClient = fake;
  sheetIdCache = null;
}

/**
 * A missing tab surfaces from the Sheets API as an "unable to parse range"
 * error (the range references a sheet name that doesn't exist). Normalise
 * that specific signal into the app's standard "run setup" error; anything
 * else is rethrown as-is. (Previously this also matched any error whose
 * message merely *mentioned* the tab name, which misclassified unrelated
 * API errors — e.g. a quota or permission error that happens to echo the
 * range/tab name back — as "sheet not found".)
 */
function wrapSheetError(err, tab) {
  const msg = (err && err.message) || String(err);
  if (/unable to parse range/i.test(msg)) {
    throw new ApiError(500, `Sheet "${tab}" not found. Run initDatabase() first.`);
  }
  throw err;
}

/* --------------------------------- Reads --------------------------------- */

/**
 * Reads every data row of a tab into JSON documents.
 * @param {string} tab
 * @return {Promise<Object[]>}
 */
async function readAll(tab) {
  const client = getClient();
  let res;
  try {
    res = await client.spreadsheets.values.get({
      spreadsheetId: CONFIG.SPREADSHEET_ID,
      range: `${tab}!A2:C`
    });
  } catch (err) {
    wrapSheetError(err, tab);
  }

  const rows = (res.data && res.data.values) || [];
  const out = [];
  rows.forEach((row, i) => {
    const raw = row[2];
    if (raw === undefined) return;
    try {
      out.push({ ...JSON.parse(raw), _row: i + 2 });
    } catch (e) {
      console.warn(`Skipping row ${i + 2} in "${tab}": invalid JSON payload`);
    }
  });
  return out;
}

/**
 * Finds a single document by its id column.
 * @param {string} tab
 * @param {string} id
 * @return {Promise<Object|null>}
 */
async function findById(tab, id) {
  const client = getClient();
  let idRes;
  try {
    idRes = await client.spreadsheets.values.get({
      spreadsheetId: CONFIG.SPREADSHEET_ID,
      range: `${tab}!A2:A`
    });
  } catch (err) {
    wrapSheetError(err, tab);
  }

  const ids = ((idRes.data && idRes.data.values) || []).map((r) => r[0]);
  const idx = ids.indexOf(id);
  if (idx === -1) return null;
  const row = idx + 2;

  let cellRes;
  try {
    cellRes = await client.spreadsheets.values.get({
      spreadsheetId: CONFIG.SPREADSHEET_ID,
      range: `${tab}!C${row}`
    });
  } catch (err) {
    wrapSheetError(err, tab);
  }

  const raw = cellRes.data && cellRes.data.values && cellRes.data.values[0] && cellRes.data.values[0][0];
  if (raw === undefined) return null;
  try {
    return { ...JSON.parse(raw), _row: row };
  } catch (e) {
    console.warn(`Skipping row ${row} in "${tab}": invalid JSON payload`);
    return null;
  }
}

/* -------------------------------- Writes --------------------------------- */

/**
 * Appends a new document row.
 * @param {string} tab
 * @param {string} id
 * @param {Object} payload
 */
async function append(tab, id, payload) {
  const client = getClient();
  try {
    await client.spreadsheets.values.append({
      spreadsheetId: CONFIG.SPREADSHEET_ID,
      range: `${tab}!A:C`,
      valueInputOption: 'RAW',
      requestBody: { values: [[id, new Date().toISOString(), JSON.stringify(payload)]] }
    });
  } catch (err) {
    wrapSheetError(err, tab);
  }
}

/**
 * Overwrites the row for an existing id.
 * @param {string} tab
 * @param {string} id
 * @param {Object} payload
 * @return {Promise<boolean>} true if updated, false if id not found
 */
async function updateById(tab, id, payload) {
  const client = getClient();
  let idRes;
  try {
    idRes = await client.spreadsheets.values.get({
      spreadsheetId: CONFIG.SPREADSHEET_ID,
      range: `${tab}!A2:A`
    });
  } catch (err) {
    wrapSheetError(err, tab);
  }

  const ids = ((idRes.data && idRes.data.values) || []).map((r) => r[0]);
  const idx = ids.indexOf(id);
  if (idx === -1) return false;
  const row = idx + 2;

  try {
    await client.spreadsheets.values.update({
      spreadsheetId: CONFIG.SPREADSHEET_ID,
      range: `${tab}!A${row}:C${row}`,
      valueInputOption: 'RAW',
      requestBody: { values: [[id, new Date().toISOString(), JSON.stringify(payload)]] }
    });
  } catch (err) {
    wrapSheetError(err, tab);
  }
  return true;
}

/* -------------------------------- Deletes --------------------------------- */

// Map<tabName, numeric sheetId>, populated by a single spreadsheets.get call.
let sheetIdCache = null;

async function loadSheetIdCache() {
  if (sheetIdCache) return sheetIdCache;
  const client = getClient();
  const res = await client.spreadsheets.get({
    spreadsheetId: CONFIG.SPREADSHEET_ID,
    fields: 'sheets.properties'
  });
  sheetIdCache = new Map();
  (res.data.sheets || []).forEach((s) => sheetIdCache.set(s.properties.title, s.properties.sheetId));
  return sheetIdCache;
}

async function getSheetId(tab) {
  const cache = await loadSheetIdCache();
  if (!cache.has(tab)) {
    throw new ApiError(500, `Sheet "${tab}" not found. Run initDatabase() first.`);
  }
  return cache.get(tab);
}

/**
 * Deletes a physical row (1-indexed, matching `_row`) from a tab.
 * @param {string} tab
 * @param {number} rowIndex 1-indexed sheet row
 */
async function deleteRow(tab, rowIndex) {
  const client = getClient();
  const sheetId = await getSheetId(tab);
  try {
    await client.spreadsheets.batchUpdate({
      spreadsheetId: CONFIG.SPREADSHEET_ID,
      requestBody: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId,
              dimension: 'ROWS',
              startIndex: rowIndex - 1,
              endIndex: rowIndex
            }
          }
        }]
      }
    });
  } catch (err) {
    wrapSheetError(err, tab);
  }
}

/**
 * Finds a document by id and deletes its row.
 * @param {string} tab
 * @param {string} id
 * @return {Promise<boolean>} true if deleted, false if id not found
 */
async function deleteById(tab, id) {
  const found = await findById(tab, id);
  if (!found) return false;
  await deleteRow(tab, found._row);
  return true;
}

module.exports = {
  ApiError,
  generateId,
  withLock,
  getAuth,
  readAll,
  findById,
  append,
  updateById,
  deleteRow,
  deleteById,
  _setClientForTests
};
