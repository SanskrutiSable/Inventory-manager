/**
 * Product Web Controller
 * Handles all web (EJS template) routes for product CRUD operations.
 * Each action is thin — business logic lives in productService.
 */

'use strict';

const { validationResult } = require('express-validator');
const productService = require('../services/productService');
const appConfig = require('../config/app');

/* ─────────────────────────────────────────────────────────────
   LIST / SEARCH / FILTER
───────────────────────────────────────────────────────────── */

/**
 * GET /products
 * Renders the product inventory list page.
 * Supports ?search=, ?category=, ?status= query parameters.
 */
async function listProducts(req, res, next) {
  try {
    const { search, category, status } = req.query;
    let products = [];
    let activeFilter = {};

    if (search && search.trim()) {
      products = await productService.searchProducts(search.trim());
      activeFilter.search = search.trim();
    } else if (category || status) {
      products = await productService.filterProducts({ category, status });
      if (category) activeFilter.category = category;
      if (status) activeFilter.status = status;
    } else {
      products = await productService.getAllProducts();
    } 


  // Temporary mock data (remove when DynamoDB is connected)
  /* products = [
  {
    id: "P001",
    name: "Laptop",
    category: "Electronics",
    description: "Dell Inspiron",
    quantity: 15,
    price: 65000,
    supplier: "Dell",
    status: "Available",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "P002",
    name: "Keyboard",
    category: "Accessories",
    description: "Mechanical Keyboard",
    quantity: 5,
    price: 2500,
    supplier: "Logitech",
    status: "Low Stock",
    createdAt: new Date(),
    updatedAt: new Date()
  }
  ];*/

    res.render('products/index', {
      title: 'Inventory',
      appName: appConfig.appName,
      products,
      categories: appConfig.productCategories,
      statuses: appConfig.productStatuses,
      activeFilter,
      successMessage: req.query.success || null,
      errorMessage: req.query.error || null,
    });
  } catch (error) {
    next(error);
  }
}

/* ─────────────────────────────────────────────────────────────
   VIEW DETAIL
───────────────────────────────────────────────────────────── */

/**
 * GET /products/:id
 * Renders a single product detail page.
 */
async function viewProduct(req, res, next) {
  try {
    const product = await productService.getProductById(req.params.id);

    if (!product) {
      return res.status(404).render('errors/404', {
        title: 'Product Not Found',
        appName: appConfig.appName,
        message: `No product found with ID: ${req.params.id}`,
      });
    }

    res.render('products/view', {
      title: product.name,
      appName: appConfig.appName,
      product,
    });
  } catch (error) {
    next(error);
  }
}

/* ─────────────────────────────────────────────────────────────
   CREATE
───────────────────────────────────────────────────────────── */

/**
 * GET /products/new
 * Renders the "Add Product" form.
 */
function newProductForm(req, res) {
  res.render('products/new', {
    title: 'Add Product',
    appName: appConfig.appName,
    categories: appConfig.productCategories,
    statuses: appConfig.productStatuses,
    errors: [],
    formData: {},
  });
}

/**
 * POST /products
 * Handles new product form submission.
 */
async function createProduct(req, res, next) {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).render('products/new', {
        title: 'Add Product',
        appName: appConfig.appName,
        categories: appConfig.productCategories,
        statuses: appConfig.productStatuses,
        errors: errors.array(),
        formData: req.body,
      });
    }

    const product = await productService.createProduct(req.body);
    res.redirect(
      `/products?success=${encodeURIComponent(`Product "${product.name}" added successfully!`)}`
    );
  } catch (error) {
    next(error);
  }
}

/* ─────────────────────────────────────────────────────────────
   EDIT / UPDATE
───────────────────────────────────────────────────────────── */

/**
 * GET /products/:id/edit
 * Renders the "Edit Product" form with prefilled values.
 */
async function editProductForm(req, res, next) {
  try {
    const product = await productService.getProductById(req.params.id);

    if (!product) {
      return res.status(404).render('errors/404', {
        title: 'Product Not Found',
        appName: appConfig.appName,
        message: `No product found with ID: ${req.params.id}`,
      });
    }

    res.render('products/edit', {
      title: `Edit: ${product.name}`,
      appName: appConfig.appName,
      categories: appConfig.productCategories,
      statuses: appConfig.productStatuses,
      product,
      errors: [],
      formData: product,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /products/:id/edit  (method-override converts to PUT)
 * Handles edit product form submission.
 */
async function updateProduct(req, res, next) {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const product = await productService.getProductById(req.params.id);
      return res.status(422).render('products/edit', {
        title: `Edit: ${product ? product.name : 'Product'}`,
        appName: appConfig.appName,
        categories: appConfig.productCategories,
        statuses: appConfig.productStatuses,
        product,
        errors: errors.array(),
        formData: req.body,
      });
    }

    const product = await productService.updateProduct(req.params.id, req.body);
    res.redirect(
      `/products/${product.id}?success=${encodeURIComponent('Product updated successfully!')}`
    );
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).render('errors/404', {
        title: 'Product Not Found',
        appName: appConfig.appName,
        message: error.message,
      });
    }
    next(error);
  }
}

/* ─────────────────────────────────────────────────────────────
   DELETE
───────────────────────────────────────────────────────────── */

/**
 * POST /products/:id/delete  (method-override converts to DELETE)
 * Deletes a product and redirects to the inventory list.
 */
async function deleteProduct(req, res, next) {
  try {
    await productService.deleteProduct(req.params.id);
    res.redirect(
      `/products?success=${encodeURIComponent('Product deleted successfully!')}`
    );
  } catch (error) {
    if (error.statusCode === 404) {
      return res.redirect(
        `/products?error=${encodeURIComponent('Product not found.')}`
      );
    }
    next(error);
  }
}

module.exports = {
  listProducts,
  viewProduct,
  newProductForm,
  createProduct,
  editProductForm,
  updateProduct,
  deleteProduct,
};
