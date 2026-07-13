/**
 * API Controller
 * Handles REST API endpoints returning JSON responses.
 * Separates API concerns from web/template concerns.
 */

'use strict';

const { validationResult } = require('express-validator');
const productService = require('../services/productService');

/* ─────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────── */

/**
 * Sends a standardized JSON success response.
 */
function sendSuccess(res, data, statusCode = 200) {
  res.status(statusCode).json({
    success: true,
    data,
  });
}

/**
 * Sends a standardized JSON error response.
 */
function sendError(res, message, statusCode = 500, details = null) {
  const response = { success: false, message };
  if (details) response.details = details;
  res.status(statusCode).json(response);
}

/* ─────────────────────────────────────────────────────────────
   API ROUTES
───────────────────────────────────────────────────────────── */

/**
 * GET /api/products
 * Returns all products. Supports ?search=, ?category=, ?status= query params.
 */
async function getAllProducts(req, res) {
  try {
    const { search, category, status } = req.query;
    let products;

    if (search && search.trim()) {
      products = await productService.searchProducts(search.trim());
    } else if (category || status) {
      products = await productService.filterProducts({ category, status });
    } else {
      products = await productService.getAllProducts();
    }

    sendSuccess(res, { products, count: products.length });
  } catch (error) {
    sendError(res, 'Failed to fetch products.', 500);
  }
}

/**
 * GET /api/products/:id
 * Returns a single product by ID.
 */
async function getProductById(req, res) {
  try {
    const product = await productService.getProductById(req.params.id);

    if (!product) {
      return sendError(res, `Product with id "${req.params.id}" not found.`, 404);
    }

    sendSuccess(res, { product });
  } catch (error) {
    sendError(res, 'Failed to fetch product.', 500);
  }
}

/**
 * POST /api/products
 * Creates a new product. Expects JSON body.
 */
async function createProduct(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendError(res, 'Validation failed.', 422, errors.array());
    }

    const product = await productService.createProduct(req.body);
    sendSuccess(res, { product }, 201);
  } catch (error) {
    sendError(res, 'Failed to create product.', 500);
  }
}

/**
 * PUT /api/products/:id
 * Updates an existing product. Expects JSON body.
 */
async function updateProduct(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendError(res, 'Validation failed.', 422, errors.array());
    }

    const product = await productService.updateProduct(req.params.id, req.body);
    sendSuccess(res, { product });
  } catch (error) {
    if (error.statusCode === 404) {
      return sendError(res, error.message, 404);
    }
    sendError(res, 'Failed to update product.', 500);
  }
}

/**
 * DELETE /api/products/:id
 * Deletes a product by ID.
 */
async function deleteProduct(req, res) {
  try {
    await productService.deleteProduct(req.params.id);
    sendSuccess(res, { message: 'Product deleted successfully.' });
  } catch (error) {
    if (error.statusCode === 404) {
      return sendError(res, error.message, 404);
    }
    sendError(res, 'Failed to delete product.', 500);
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
