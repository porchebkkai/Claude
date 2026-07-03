/**
 * scripts/setup.js
 * ---------------------------------------------------------------------------
 * Node equivalent of Setup.gs's initDatabase(). Run once (and safely re-run):
 *   node scripts/setup.js
 * Creates the 6 tabs this app needs (id | timestamp | json_payload, row 1
 * frozen) and seeds Categories / Users only on tabs it just created.
 * ---------------------------------------------------------------------------
 */

const { sheets } = require('@googleapis/sheets');
const { CONFIG } = require('../config');
const { getAuth, generateId, append } = require('../services/sheets');

const HEADER_ROW = ['id', 'timestamp', 'json_payload'];

const TABS = [
  CONFIG.SHEETS.MEDIA,
  CONFIG.SHEETS.CATEGORIES,
  CONFIG.SHEETS.FAVORITES,
  CONFIG.SHEETS.COMMENTS,
  CONFIG.SHEETS.DOWNLOADS,
  CONFIG.SHEETS.USERS
];

async function main() {
  if (!CONFIG.SPREADSHEET_ID) {
    throw new Error('SPREADSHEET_ID is not set (check server/.env).');
  }

  const client = sheets({ version: 'v4', auth: getAuth() });
  const spreadsheetId = CONFIG.SPREADSHEET_ID;

  const meta = await client.spreadsheets.get({ spreadsheetId, fields: 'sheets.properties' });
  const existing = new Set((meta.data.sheets || []).map((s) => s.properties.title));

  const created = [];
  for (const tab of TABS) {
    if (existing.has(tab)) continue;
    await client.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{
          addSheet: { properties: { title: tab, gridProperties: { frozenRowCount: 1 } } }
        }]
      }
    });
    await client.spreadsheets.values.update({
      spreadsheetId,
      range: `${tab}!A1:C1`,
      valueInputOption: 'RAW',
      requestBody: { values: [HEADER_ROW] }
    });
    created.push(tab);
  }

  if (created.includes(CONFIG.SHEETS.CATEGORIES)) await seedCategories();
  if (created.includes(CONFIG.SHEETS.USERS)) await seedAdminUsers();

  console.log(created.length
    ? `Created sheets: ${created.join(', ')}`
    : 'All sheets already existed. Database is ready.');
}

async function seedCategories() {
  const names = [
    'Quran & Islamic Studies',
    'Arabic Language',
    'Mathematics',
    'Science',
    'English Language',
    'Social Studies'
  ];
  for (const name of names) {
    const categoryId = generateId('CAT');
    await append(CONFIG.SHEETS.CATEGORIES, categoryId, {
      categoryId,
      name,
      type: 'Department',
      description: '',
      createdDate: new Date().toISOString()
    });
  }
}

async function seedAdminUsers() {
  for (const email of CONFIG.ADMIN_EMAILS) {
    if (!email) continue;
    await append(CONFIG.SHEETS.USERS, email.toLowerCase(), {
      email,
      displayName: '',
      role: 'Admin',
      addedDate: new Date().toISOString()
    });
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}

module.exports = { main };
