/**
 * Application Configuration
 * Centralizes all app-level configuration from environment variables.
 */

'use strict';

module.exports = {
  // Server
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Application metadata
  appName: 'Inventory Manager',
  appVersion: '1.0.0',

  // Product status options
  productStatuses: ['Available', 'Low Stock', 'Out of Stock'],

  // Product categories (extendable)
  productCategories: [
    'Electronics',
    'Clothing',
    'Food & Beverage',
    'Furniture',
    'Automotive',
    'Health & Beauty',
    'Sports & Outdoors',
    'Books & Media',
    'Toys & Games',
    'Office Supplies',
    'Hardware & Tools',
    'Other',
  ],

  // Pagination
  defaultPageSize: 20,

  // Low stock threshold
  lowStockThreshold: 10,
};
