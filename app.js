/**
 * Inventory Manager — Express Application Entry Point
 * ────────────────────────────────────────────────────────────
 * Initializes environment variables, sets up middleware,
 * registers routes, bootstraps the DynamoDB table,
 * and starts the HTTP server.
 */

'use strict';

// Load environment variables first, before any other imports
require('dotenv').config();

const express = require('express');
const path = require('path');
const morgan = require('morgan');
const methodOverride = require('method-override');

const appConfig = require('./config/app');
const { initializeTable } = require('./services/tableService');

// Route modules
const dashboardRoutes = require('./routes/dashboard');
const productRoutes = require('./routes/products');
const apiRoutes = require('./routes/api');

/* ─────────────────────────────────────────────────────────────
   APP INITIALIZATION
───────────────────────────────────────────────────────────── */

const app = express();

/* ─────────────────────────────────────────────────────────────
   VIEW ENGINE
───────────────────────────────────────────────────────────── */

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

/* ─────────────────────────────────────────────────────────────
   STATIC FILES
───────────────────────────────────────────────────────────── */

app.use(express.static(path.join(__dirname, 'public')));

/* ─────────────────────────────────────────────────────────────
   MIDDLEWARE
───────────────────────────────────────────────────────────── */

// HTTP request logger
app.use(morgan('dev'));

// Parse URL-encoded form bodies (from HTML forms)
app.use(express.urlencoded({ extended: true }));

// Parse JSON bodies (from API clients)
app.use(express.json());

// Support PUT and DELETE from HTML forms via _method query/body param
app.use(methodOverride('_method'));

/* ─────────────────────────────────────────────────────────────
   ROUTES
───────────────────────────────────────────────────────────── */

// Web routes
app.use('/', dashboardRoutes);
app.use('/products', productRoutes);

// REST API routes
app.use('/api', apiRoutes);

// Health check at root API level
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: appConfig.appName,
    version: appConfig.appVersion,
  });
});

/* ─────────────────────────────────────────────────────────────
   ERROR HANDLERS
───────────────────────────────────────────────────────────── */

// 404 — Not Found
app.use((req, res) => {
  // Return JSON for API requests, HTML for browser requests
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'Route not found.' });
  }

  res.status(404).render('errors/404', {
    title: 'Page Not Found',
    appName: appConfig.appName,
    message: `The page "${req.path}" does not exist.`,
  });
});

// 500 — Internal Server Error
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('❌  Unhandled error:', err.stack || err.message);

  if (req.path.startsWith('/api')) {
    return res.status(500).json({
      success: false,
      message: 'An internal server error occurred.',
    });
  }

  res.status(500).render('errors/500', {
    title: 'Server Error',
    appName: appConfig.appName,
    message:
      appConfig.nodeEnv === 'development'
        ? err.message
        : 'An unexpected error occurred. Please try again later.',
  });
});

/* ─────────────────────────────────────────────────────────────
   SERVER STARTUP
───────────────────────────────────────────────────────────── */

async function startServer() {
  try {
    // Ensure DynamoDB table exists before accepting traffic
    console.log('⚙️   Connecting to DynamoDB...');
    await initializeTable();

    app.listen(appConfig.port, () => {
      console.log('');
      console.log('╔══════════════════════════════════════════╗');
      console.log(`║   🚀  ${appConfig.appName} is running!       ║`);
      console.log(`║   📦  http://localhost:${appConfig.port}              ║`);
      console.log(`║   🛢️   DynamoDB: ${process.env.DYNAMODB_ENDPOINT || 'AWS'}         ║`);
      console.log('╚══════════════════════════════════════════╝');
      console.log('');
    });
  } catch (error) {
    console.error('❌  Failed to start server:', error.message);
    console.error('');
    console.error(
      '   Make sure DynamoDB Local is running on:',
      process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000'
    );
    console.error('   You can start it with:');
    console.error(
      '   java -Djava.library.path=./DynamoDBLocal_lib -jar DynamoDBLocal.jar -sharedDb'
    );
    console.error('');
    process.exit(1);
  }
}

startServer();

module.exports = app; // Export for testing
