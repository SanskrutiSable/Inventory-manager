/**
 * Product Service
 * Contains all business logic and DynamoDB operations for products.
 * Controllers should call this service; they should NOT touch DynamoDB directly.
 */

'use strict';

const {
  PutCommand,
  GetCommand,
  DeleteCommand,
  ScanCommand,
  UpdateCommand,
} = require('@aws-sdk/lib-dynamodb');

const { docClient, TABLE_NAME } = require('../config/database');
const ProductModel = require('../models/product');
const appConfig = require('../config/app');

/* ─────────────────────────────────────────────────────────────
   READ OPERATIONS
───────────────────────────────────────────────────────────── */

/**
 * Retrieve all products from DynamoDB.
 * DynamoDB Scan is used because this is a small-scale app.
 * For large datasets, use Query with a GSI.
 *
 * @returns {Promise<Object[]>} Array of formatted product objects
 */
async function getAllProducts() {
  const command = new ScanCommand({ TableName: TABLE_NAME });
  const result = await docClient.send(command);

  // Sort by createdAt descending (newest first)
  const products = (result.Items || []).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return products.map(ProductModel.formatProduct);
}

/**
 * Retrieve a single product by its UUID.
 *
 * @param {string} id - Product UUID
 * @returns {Promise<Object|null>} Formatted product or null if not found
 */
async function getProductById(id) {
  const command = new GetCommand({
    TableName: TABLE_NAME,
    Key: { id },
  });

  const result = await docClient.send(command);
  if (!result.Item) return null;

  return ProductModel.formatProduct(result.Item);
}

/**
 * Search products by name or supplier (case-insensitive, substring match).
 * Uses a DynamoDB Scan with a filter expression.
 *
 * @param {string} query - Search string
 * @returns {Promise<Object[]>} Matching formatted products
 */
async function searchProducts(query) {
  const lowerQuery = query.toLowerCase();

  const command = new ScanCommand({ TableName: TABLE_NAME });
  const result = await docClient.send(command);

  const filtered = (result.Items || []).filter(
    (item) =>
      (item.name && item.name.toLowerCase().includes(lowerQuery)) ||
      (item.supplier && item.supplier.toLowerCase().includes(lowerQuery))
  );

  return filtered
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(ProductModel.formatProduct);
}

/**
 * Filter products by category and/or status.
 *
 * @param {Object} filters - { category?: string, status?: string }
 * @returns {Promise<Object[]>} Matching formatted products
 */
async function filterProducts(filters = {}) {
  const command = new ScanCommand({ TableName: TABLE_NAME });
  const result = await docClient.send(command);

  let items = result.Items || [];

  if (filters.category) {
    items = items.filter(
      (item) =>
        item.category &&
        item.category.toLowerCase() === filters.category.toLowerCase()
    );
  }

  if (filters.status) {
    items = items.filter(
      (item) =>
        item.status &&
        item.status.toLowerCase() === filters.status.toLowerCase()
    );
  }

  return items
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(ProductModel.formatProduct);
}

/* ─────────────────────────────────────────────────────────────
   WRITE OPERATIONS
───────────────────────────────────────────────────────────── */

/**
 * Create a new product in DynamoDB.
 *
 * @param {Object} data - Raw product data from request body
 * @returns {Promise<Object>} The created product (formatted)
 */
async function createProduct(data) {
  const product = ProductModel.createProduct(data);

  const command = new PutCommand({
    TableName: TABLE_NAME,
    Item: product,
    // Ensure we don't accidentally overwrite an existing item (safety check)
    ConditionExpression: 'attribute_not_exists(id)',
  });

  await docClient.send(command);
  return ProductModel.formatProduct(product);
}

/**
 * Update an existing product.
 *
 * @param {string} id     - Product UUID
 * @param {Object} data   - Fields to update
 * @returns {Promise<Object>} The updated product (formatted)
 * @throws {Error} If product not found
 */
async function updateProduct(id, data) {
  // First, fetch the existing product to merge changes
  const existing = await getProductById(id);
  if (!existing) {
    const err = new Error(`Product with id "${id}" not found.`);
    err.statusCode = 404;
    throw err;
  }

  const updated = ProductModel.updateProduct(existing, data);

  const command = new PutCommand({
    TableName: TABLE_NAME,
    Item: updated,
  });

  await docClient.send(command);
  return ProductModel.formatProduct(updated);
}

/**
 * Delete a product by its UUID.
 *
 * @param {string} id - Product UUID
 * @returns {Promise<void>}
 * @throws {Error} If product not found
 */
async function deleteProduct(id) {
  // Verify product exists before attempting delete
  const existing = await getProductById(id);
  if (!existing) {
    const err = new Error(`Product with id "${id}" not found.`);
    err.statusCode = 404;
    throw err;
  }

  const command = new DeleteCommand({
    TableName: TABLE_NAME,
    Key: { id },
  });

  await docClient.send(command);
}

/* ─────────────────────────────────────────────────────────────
   DASHBOARD / STATS OPERATIONS
───────────────────────────────────────────────────────────── */

/**
 * Fetches dashboard statistics:
 * - Total products
 * - Low stock count
 * - Out of stock count
 * - Recently added products (last 5)
 *
 * @returns {Promise<Object>} Dashboard stats object
 */
async function getDashboardStats() {
  const command = new ScanCommand({ TableName: TABLE_NAME });
  const result = await docClient.send(command);
  const items = result.Items || [];

  const totalProducts = items.length;
  const lowStockProducts = items.filter((i) => i.status === 'Low Stock').length;
  const outOfStockProducts = items.filter(
    (i) => i.status === 'Out of Stock'
  ).length;

  // Sort by createdAt and pick the 5 most recent
  const recentProducts = items
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map(ProductModel.formatProduct);

  return {
    totalProducts,
    lowStockProducts,
    outOfStockProducts,
    recentProducts,
  };
}

module.exports = {
  getAllProducts,
  getProductById,
  searchProducts,
  filterProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getDashboardStats,
};
