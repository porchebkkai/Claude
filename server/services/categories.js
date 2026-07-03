/**
 * services/categories.js
 * ---------------------------------------------------------------------------
 * Node port of Categories.gs: department/category CRUD backing the
 * "Category Management" page and the department dropdowns.
 * ---------------------------------------------------------------------------
 */

const { CONFIG } = require('../config');
const { ApiError, generateId, withLock, readAll, findById, updateById, deleteRow, append } = require('./sheets');

const CATEGORIES = CONFIG.SHEETS.CATEGORIES;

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

/**
 * Returns all categories.
 * @return {Promise<Object[]>}
 */
async function getCategories() {
  return readAll(CATEGORIES);
}

/**
 * Adds a category.
 * @param {Object} cat { name, type, description }
 * @return {Promise<Object>} Saved category.
 */
async function addCategory(cat) {
  cat = cat || {};
  const name = String(cat.name || '').trim();
  if (!name) throw new ApiError(400, 'Category name is required.');

  return withLock(async () => {
    const categories = await readAll(CATEGORIES);
    const exists = categories.some((c) => c.name.toLowerCase() === name.toLowerCase());
    if (exists) throw new ApiError(400, 'A category named "' + name + '" already exists.');

    const row = {
      categoryId: generateId('CAT'),
      name,
      type: cat.type || 'Department',
      description: cat.description || '',
      createdDate: new Date().toISOString()
    };
    await append(CATEGORIES, row.categoryId, row);
    return row;
  });
}

/**
 * Updates a category. No duplicate-name check on rename (matches Categories.gs).
 * @param {string} categoryId ID.
 * @param {Object} fields { name, type, description }
 * @return {Promise<Object>} { success: true }
 */
async function updateCategory(categoryId, fields) {
  fields = fields || {};
  return withLock(async () => {
    const found = await findById(CATEGORIES, categoryId);
    if (!found) throw new ApiError(404, 'Category not found.');

    const merged = {
      categoryId: found.categoryId,
      name: fields.name !== undefined ? fields.name : found.name,
      type: fields.type !== undefined ? fields.type : found.type,
      description: fields.description !== undefined ? fields.description : found.description,
      createdDate: found.createdDate
    };
    await updateById(CATEGORIES, categoryId, merged);
    return { success: true };
  });
}

/**
 * Deletes a category.
 * @param {string} categoryId ID.
 * @return {Promise<Object>} { success: true }
 */
async function deleteCategory(categoryId) {
  return withLock(async () => {
    const found = await findById(CATEGORIES, categoryId);
    if (!found) throw new ApiError(404, 'Category not found.');
    await deleteRow(CATEGORIES, found._row);
    return { success: true };
  });
}

module.exports = { getDepartments, getCategories, addCategory, updateCategory, deleteCategory };
