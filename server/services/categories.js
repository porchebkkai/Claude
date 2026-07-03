/**
 * services/categories.js
 * ---------------------------------------------------------------------------
 * Node port of Categories.gs. Only getDepartments() is needed for the
 * bootstrap route today; later tasks extend this file with full CRUD.
 * ---------------------------------------------------------------------------
 */

const { CONFIG } = require('../config');
const { readAll } = require('./sheets');

/**
 * Department / subject-group names used to populate dropdowns.
 * @return {Promise<string[]>}
 */
async function getDepartments() {
  const categories = await readAll(CONFIG.SHEETS.CATEGORIES);
  return categories
    .filter((c) => !c.type || c.type === 'Department')
    .map((c) => c.name);
}

module.exports = { getDepartments };
