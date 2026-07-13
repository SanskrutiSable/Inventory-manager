/**
 * Dashboard Controller
 * Handles the main dashboard page rendering with stats and recent products.
 */

'use strict';

const productService = require('../services/productService');
const appConfig = require('../config/app');

/**
 * GET /
 * Renders the main dashboard with inventory summary stats.
 */
async function getDashboard(req, res, next) {
  try {
    const stats = await productService.getDashboardStats();

    res.render('dashboard', {
      title: 'Dashboard',
      appName: appConfig.appName,
      ...stats,
      successMessage: req.query.success || null,
      errorMessage: req.query.error || null,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboard };
