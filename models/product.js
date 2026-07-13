/**
 * Product Model
 * Defines the Product schema and factory functions.
 * No ORM is used — DynamoDB is schema-less; this model enforces structure
 * at the application level.
 */

'use strict';

const { v4: uuidv4 } = require('uuid');
const appConfig = require('../config/app');

/**
 * Valid product statuses
 */
const STATUSES = appConfig.productStatuses;

/**
 * Creates a new Product object with all required fields.
 *
 * @param {Object} data - Raw product data from request body
 * @returns {Object} - A fully formed product object ready for DynamoDB
 */
function createProduct(data) {
  const now = new Date().toISOString();

  return {
    id: uuidv4(),
    name: data.name.trim(),
    category: data.category.trim(),
    description: data.description ? data.description.trim() : '',
    quantity: parseInt(data.quantity, 10),
    price: parseFloat(parseFloat(data.price).toFixed(2)),
    supplier: data.supplier ? data.supplier.trim() : '',
    status: data.status || deriveStatus(parseInt(data.quantity, 10)),
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Merges update data into an existing product.
 *
 * @param {Object} existing - The current product from DynamoDB
 * @param {Object} updates  - The fields to update from request body
 * @returns {Object} - Updated product object
 */
function updateProduct(existing, updates) {
  const quantity =
    updates.quantity !== undefined
      ? parseInt(updates.quantity, 10)
      : existing.quantity;

  return {
    ...existing,
    name: updates.name ? updates.name.trim() : existing.name,
    category: updates.category ? updates.category.trim() : existing.category,
    description:
      updates.description !== undefined
        ? updates.description.trim()
        : existing.description,
    quantity,
    price:
      updates.price !== undefined
        ? parseFloat(parseFloat(updates.price).toFixed(2))
        : existing.price,
    supplier:
      updates.supplier !== undefined
        ? updates.supplier.trim()
        : existing.supplier,
    status: updates.status || deriveStatus(quantity),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Automatically derives a product status based on quantity.
 * This can be overridden by explicitly passing a status.
 *
 * @param {number} quantity
 * @returns {string}
 */
function deriveStatus(quantity) {
  if (quantity <= 0) return 'Out of Stock';
  if (quantity <= 10) return 'Low Stock';
  return 'Available';
}

/**
 * Formats a product for display (adds derived/formatted fields).
 *
 * @param {Object} product - Raw product from DynamoDB
 * @returns {Object}
 */
function formatProduct(product) {
  return {
    ...product,
    priceFormatted: `$${parseFloat(product.price || 0).toFixed(2)}`,
    createdAtFormatted: product.createdAt
      ? new Date(product.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : 'N/A',
    updatedAtFormatted: product.updatedAt
      ? new Date(product.updatedAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'N/A',
    statusClass: getStatusClass(product.status),
  };
}

/**
 * Returns a Bootstrap badge class for the given status.
 *
 * @param {string} status
 * @returns {string}
 */
function getStatusClass(status) {
  switch (status) {
    case 'Available':
      return 'success';
    case 'Low Stock':
      return 'warning';
    case 'Out of Stock':
      return 'danger';
    default:
      return 'secondary';
  }
}

module.exports = {
  STATUSES,
  createProduct,
  updateProduct,
  formatProduct,
  deriveStatus,
  getStatusClass,
};
