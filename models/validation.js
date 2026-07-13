/**
 * Product Validation Rules
 * Uses express-validator for server-side validation.
 * Shared between web routes and API routes.
 */

'use strict';

const { body } = require('express-validator');
const appConfig = require('../config/app');

/**
 * Validation rules for creating a new product.
 */
const createProductRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required.')
    .isLength({ max: 200 }).withMessage('Product name must be under 200 characters.'),

  body('category')
    .trim()
    .notEmpty().withMessage('Category is required.'),

  body('description')
    .trim()
    .optional({ checkFalsy: true })
    .isLength({ max: 1000 }).withMessage('Description must be under 1000 characters.'),

  body('quantity')
    .notEmpty().withMessage('Quantity is required.')
    .isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer.'),

  body('price')
    .notEmpty().withMessage('Price is required.')
    .isFloat({ min: 0 }).withMessage('Price must be a non-negative number.'),

  body('supplier')
    .trim()
    .optional({ checkFalsy: true })
    .isLength({ max: 200 }).withMessage('Supplier name must be under 200 characters.'),

  body('status')
    .optional({ checkFalsy: true })
    .isIn(appConfig.productStatuses)
    .withMessage(`Status must be one of: ${appConfig.productStatuses.join(', ')}.`),
];

/**
 * Validation rules for updating an existing product.
 * All fields are optional (partial updates allowed via API).
 */
const updateProductRules = [
  body('name')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 200 }).withMessage('Product name must be under 200 characters.'),

  body('category')
    .optional({ checkFalsy: true })
    .trim(),

  body('description')
    .trim()
    .optional({ checkFalsy: true })
    .isLength({ max: 1000 }).withMessage('Description must be under 1000 characters.'),

  body('quantity')
    .optional({ checkFalsy: true })
    .isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer.'),

  body('price')
    .optional({ checkFalsy: true })
    .isFloat({ min: 0 }).withMessage('Price must be a non-negative number.'),

  body('supplier')
    .trim()
    .optional({ checkFalsy: true })
    .isLength({ max: 200 }).withMessage('Supplier name must be under 200 characters.'),

  body('status')
    .optional({ checkFalsy: true })
    .isIn(appConfig.productStatuses)
    .withMessage(`Status must be one of: ${appConfig.productStatuses.join(', ')}.`),
];

module.exports = { createProductRules, updateProductRules };
