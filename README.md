# 📦 Inventory Manager

A production-ready **Inventory Management System** built with **Node.js**, **Express**, **EJS**, and **Amazon DynamoDB**. Features a modern dark-mode admin dashboard with full CRUD operations, real-time search, category/status filtering, and a REST API.

---

## ✨ Features

- **Dashboard** — Live stats (total, low stock, out-of-stock), recently added products
- **Inventory List** — Full product table with search, category filter, and status filter
- **Add Product** — Form with server-side validation
- **Edit Product** — Prefilled form to update any field
- **Product Detail** — Card-based view with total value computation
- **Delete** — Confirmation modal before permanent deletion
- **REST API** — Full JSON API on `/api/products`
- **Health Check** — `GET /health` and `GET /api/health`
- **Error Pages** — Custom 404 and 500 pages
- **Responsive** — Works on desktop, tablet, and mobile

---

## 🖥️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Runtime    | Node.js ≥ 18                        |
| Framework  | Express.js                          |
| Templates  | EJS                                 |
| Styling    | Bootstrap 5.3 + Custom CSS          |
| Database   | Amazon DynamoDB / DynamoDB Local    |
| AWS SDK    | `@aws-sdk/client-dynamodb` v3       |
| Validation | `express-validator`                 |
| UUIDs      | `uuid` v10                          |
| Logging    | `morgan`                            |

---

## 📂 Project Structure

```
inventory-manager/
├── app.js                      # Express app entry point
├── package.json
├── .env                        # Your local env vars (not committed)
├── .env.example                # Template for env vars
├── README.md
│
├── config/
│   ├── app.js                  # App-level configuration
│   └── database.js             # DynamoDB client setup
│
├── models/
│   ├── product.js              # Product schema + factory functions
│   └── validation.js           # express-validator rules
│
├── services/
│   ├── productService.js       # All DynamoDB CRUD + business logic
│   └── tableService.js         # DynamoDB table auto-creation
│
├── controllers/
│   ├── dashboardController.js  # Dashboard page handler
│   ├── productController.js    # Product web page handlers
│   └── apiController.js        # REST API handlers
│
├── routes/
│   ├── dashboard.js            # GET /
│   ├── products.js             # /products/* web routes
│   └── api.js                  # /api/* REST routes
│
├── views/
│   ├── dashboard.ejs           # Dashboard page
│   ├── partials/
│   │   ├── header.ejs          # Sidebar + top navbar
│   │   └── footer.ejs          # Scripts + closing tags
│   ├── products/
│   │   ├── index.ejs           # Product list + search + filter
│   │   ├── new.ejs             # Add product form
│   │   ├── edit.ejs            # Edit product form
│   │   └── view.ejs            # Product detail page
│   └── errors/
│       ├── 404.ejs
│       └── 500.ejs
│
└── public/
    ├── css/
    │   └── style.css           # Custom dark-theme CSS
    └── js/
        └── app.js              # Client-side JS
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Server
PORT=3000

# AWS Credentials (use "local" for DynamoDB Local)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=local
AWS_SECRET_ACCESS_KEY=local

# DynamoDB Local endpoint (remove for production AWS)
DYNAMODB_ENDPOINT=http://localhost:8000

# DynamoDB Table Name
TABLE_NAME=inventory-products
```

> **For production AWS DynamoDB**: Remove `DYNAMODB_ENDPOINT` and set real AWS credentials.

---

## 🚀 Installation & Running

### Prerequisites

- Node.js ≥ 18
- Java 8+ (for DynamoDB Local)
- DynamoDB Local JAR

### 1. Install Dependencies

```bash
npm install
```

### 2. Start DynamoDB Local

Download from [AWS DynamoDB Local](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBLocal.html), then run:

```bash
java -Djava.library.path=./DynamoDBLocal_lib -jar DynamoDBLocal.jar -sharedDb
```

DynamoDB Local runs on `http://localhost:8000` by default.

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env if needed (defaults work with DynamoDB Local)
```

### 4. Start the Application

```bash
# Production mode
npm start

# Development mode (auto-restart on file changes)
npm run dev
```

The app will:
1. Connect to DynamoDB
2. Auto-create the `inventory-products` table if it doesn't exist
3. Start the server on `http://localhost:3000`

---

## 📡 REST API Documentation

All endpoints are under `/api`. Responses use the format:

```json
{
  "success": true,
  "data": { ... }
}
```

### Health Check

| Method | Endpoint  | Description          |
|--------|-----------|----------------------|
| GET    | `/health` | App health status    |
| GET    | `/api/health` | API health status |

### Products

| Method | Endpoint            | Description                  |
|--------|---------------------|------------------------------|
| GET    | `/api/products`     | List all products            |
| GET    | `/api/products/:id` | Get single product           |
| POST   | `/api/products`     | Create a new product         |
| PUT    | `/api/products/:id` | Update an existing product   |
| DELETE | `/api/products/:id` | Delete a product             |

#### Query Parameters (GET /api/products)

| Parameter  | Description                                  |
|------------|----------------------------------------------|
| `search`   | Search by product name or supplier           |
| `category` | Filter by exact category name                |
| `status`   | Filter by status: `Available`, `Low Stock`, `Out of Stock` |

#### Product Object Schema

```json
{
  "id":          "uuid-v4",
  "name":        "Wireless Mouse",
  "category":    "Electronics",
  "description": "Ergonomic wireless mouse",
  "quantity":    50,
  "price":       29.99,
  "supplier":    "Acme Corp",
  "status":      "Available",
  "createdAt":   "2024-01-15T10:30:00.000Z",
  "updatedAt":   "2024-01-15T10:30:00.000Z"
}
```

#### Create Product (POST /api/products)

**Request Body:**
```json
{
  "name":        "Wireless Keyboard",
  "category":    "Electronics",
  "description": "Compact wireless keyboard",
  "quantity":    25,
  "price":       49.99,
  "supplier":    "TechCo",
  "status":      "Available"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "product": { ... }
  }
}
```

#### Error Response Format

```json
{
  "success": false,
  "message": "Validation failed.",
  "details": [
    { "msg": "Product name is required.", "path": "name" }
  ]
}
```

---

## 📦 Product Status Logic

Status is auto-derived from quantity if not specified:

| Quantity    | Status        |
|-------------|---------------|
| `<= 0`      | Out of Stock  |
| `1 – 10`    | Low Stock     |
| `> 10`      | Available     |

---

## 🔍 Available Categories

Electronics, Clothing, Food & Beverage, Furniture, Automotive, Health & Beauty, Sports & Outdoors, Books & Media, Toys & Games, Office Supplies, Hardware & Tools, Other

---

## ⌨️ Keyboard Shortcuts

| Key | Action                      |
|-----|-----------------------------|
| `/` | Focus the search input      |

---

## 🛠️ Development Notes

- **No authentication** — add middleware like `express-session` or JWT for production
- **DynamoDB Scan** is used for listing/searching — fine for small datasets; use GSI + Query for scale
- **method-override** is used so HTML `<form>` tags can send `PUT`/`DELETE`

---

## 📄 License

MIT
