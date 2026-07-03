/**
 * routes/categories.js
 * ---------------------------------------------------------------------------
 * Category/department CRUD endpoints (Node port of the client-callable
 * functions in Categories.gs).
 * ---------------------------------------------------------------------------
 */

const { Router } = require('express');
const { wrap } = require('../middleware/http');
const { requireRole } = require('../middleware/auth');
const { getCategories, getDepartments, addCategory, updateCategory, deleteCategory } = require('../services/categories');

const router = Router();

router.get('/categories', wrap(async (req, res) => {
  res.json(await getCategories());
}));

router.get('/departments', wrap(async (req, res) => {
  res.json(await getDepartments());
}));

router.post('/categories', requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await addCategory(req.body));
}));

router.put('/categories/:id', requireRole('Teacher'), wrap(async (req, res) => {
  res.json(await updateCategory(req.params.id, req.body));
}));

router.delete('/categories/:id', requireRole('Admin'), wrap(async (req, res) => {
  res.json(await deleteCategory(req.params.id));
}));

module.exports = router;
