/**
 * Web Routes — Products
 * Handles all product CRUD web routes (EJS template responses).
 * Uses method-override so HTML forms can send PUT/DELETE requests.
 */

'use strict';

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { createProductRules, updateProductRules } = require('../models/validation');

// GET  /products          → list/search/filter all products
router.get('/', productController.listProducts);

// GET  /products/new      → show "Add Product" form
// NOTE: Must come before /:id to avoid "new" being treated as an ID
router.get('/new', productController.newProductForm);

// POST /products          → create new product
router.post('/', createProductRules, productController.createProduct);

// GET  /products/:id      → view product detail
router.get('/:id', productController.viewProduct);

// GET  /products/:id/edit → show "Edit Product" form
router.get('/:id/edit', productController.editProductForm);

// POST /products/:id/edit → update product (method-override sends as PUT)
router.post('/:id/edit', updateProductRules, productController.updateProduct);

// POST /products/:id/delete → delete product (method-override sends as DELETE)
router.post('/:id/delete', productController.deleteProduct);

module.exports = router;
