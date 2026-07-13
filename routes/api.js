/**
 * REST API Routes — /api
 * Returns JSON responses. Separate from web routes.
 */

'use strict';

const express = require('express');
const router = express.Router();
const apiController = require('../controllers/apiController');
const { createProductRules, updateProductRules } = require('../models/validation');

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Inventory Manager API',
    version: '1.0.0',
  });
});

// Products endpoints
router.get('/products', apiController.getAllProducts);
router.get('/products/:id', apiController.getProductById);
router.post('/products', createProductRules, apiController.createProduct);
router.put('/products/:id', updateProductRules, apiController.updateProduct);
router.delete('/products/:id', apiController.deleteProduct);

module.exports = router;
