<div align="center">

# ElastoMech — Rubber Manufacturing & Inventory ERP

**Full-stack production, compounding, inventory ledger, and order-tracking platform built for rubber moulding and extrusion facilities.**

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=111)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Overview](#-overview) · [Architecture](#-system-architecture) · [Features](#-core-modules) · [Quick Start](#-quick-start) · [Environment](#-environment-variables) · [API Reference](#-rest-api-reference) · [Deployment](#-deployment-checklist)

</div>

---

## Overview

**ElastoMech** digitizes the shop-floor material lifecycle of a rubber manufacturing plant—from raw rubber and chemical procurement all the way through formulation compounding, batch mixing, moulding/extrusion production, and customer order dispatch.

Every production stage maintains an auditable inward/outward stock ledger and cascades consumption automatically:

1. **Raw Materials** (`rubber` & `chemical` stock with per-kg rates and transaction logs)
2. **Compounding Formulas** (recipes with ingredient weights, PHR values, and lot multipliers)
3. **Mixing Logs** (shift/operator/machine batch records that automatically deduct raw material stock)
4. **Product Catalog** (`Moulding` and `Extrusion` article specs linked to compound formulas and fill weights)
5. **Moulding & Finished Goods Logging** (finished output logs that automatically deduct compound balances)
6. **Production Orders & Shift Notes** (order creation with printable job cards, status/priority/dispatch tracking, and persistent plant notes)

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React 18 + Tailwind CSS)"]
        UI["Role Views (Admin & Worker)"]
        API["API Config (REACT_APP_API_URL)"]
        UI --> API
    end

    subgraph Server["Backend (Node.js + Express REST API)"]
        Auth["/api/auth (HS256 JWT)"]
        Items["/api/items (Raw Materials)"]
        Formulas["/api/formulas (Recipes & Mixing)"]
        Products["/api/products (Catalog & Moulding)"]
        Orders["/api/orders (Production Orders)"]
        Notes["/api/notes (Shift Notepad)"]
    end

    subgraph DB["MongoDB (ElastoMechDB)"]
        ColItems[("items")]
        ColFormulas[("formulas")]
        ColProducts[("products")]
        ColOrders[("orders")]
        ColNotes[("notes")]
    end

    API -->|"HTTP / JSON"| Server
    Items --> ColItems
    Formulas --> ColFormulas
    Products --> ColProducts
    Orders --> ColOrders
    Notes --> ColNotes

    Formulas -.->|"Auto-deduct raw stock on mix"| Items
    Products -.->|"Auto-deduct compound on mould"| Formulas
    Orders -.->|"Auto-deduct ingredients on output"| Items
```

---

## Core Modules

| Module | Route(s) | Capabilities |
| :--- | :--- | :--- |
| **Authentication** | `/` | Role-aware login (`admin` / `worker`), HS256 JWT issuance, cookie + `localStorage` session persistence, route protection |
| **Raw Material Inventory** | `/admin/inventory`, `/worker/inventory` | Manage `rubber` and `chemical` materials, per-kg rates (₹), live stock quantities, search, and inline admin editing |
| **Material Inward / Outward Ledger** | `/admin/inventorylogging` | Record inward receipts and outward issues per material with automatic running balance calculation |
| **Formula Bin** | `/admin/formula-bin`, `/worker/formula-bin` | Create, edit, search, and delete rubber compounding formulas with ingredient weights (kg), PHR, lot multiplier, and total batch weight |
| **Mixing Batch Logger** | `/admin/formulaInventory` | Log shift, order no., machine no., operator, batch no., and batch count; automatically posts outward raw-material deductions |
| **Product Bin** | `/admin/productBin` | Maintain `Moulding` and `Extrusion` article specs (article no., temperature `UT-LT °C`, linked formulas + fill weights, mould no., cavities, cycle time, expected cycles/24h, labour count, hardness) with search & sorting |
| **Moulding / Finished Goods Ledger** | `/admin/productinventory` | Record finished product inward/outward quantities and automatically deduct linked formula compound weights |
| **Production Orders** | `/admin/orders`, `/admin/add-order`, `/worker/add-order` | Create article-linked or custom-formula orders, calculate total compound weight, print production sheets, and update status, priority, and dispatch actions |
| **Shift Notepad** | `/admin/board` | Create, edit, and delete persistent shop-floor notes and production reminders |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, React Router v7, Tailwind CSS 3, Framer Motion, Headless UI, Heroicons, React Icons, Axios, `js-cookie` |
| **Backend** | Node.js (ES Modules), Express 4, Mongoose 8, CORS, `cookie-parser`, `dotenv`, Axios, Node built-in `crypto` (HS256 JWT) |
| **Database** | MongoDB (local instance or MongoDB Atlas) |
| **Testing** | Node built-in test runner (`node --test`) for Backend · Jest + React Testing Library for Frontend |

---

## Project Structure

```text
Elastomech-master/
├── .gitignore                      # Root ignores (node_modules, .env, build, OS artifacts)
├── README.md                       # Project documentation
├── Backend/
│   ├── .env.example                # Backend environment template
│   ├── app.js                      # Express app entry point, middleware, route mounting
│   ├── package.json                # Backend scripts (start, dev, test) & dependencies
│   ├── controller/
│   │   └── orderController.js      # Order CRUD + ingredient inventory deduction logic
│   ├── database/
│   │   └── connect.js              # MongoDB connection via MONGO_URI
│   ├── models/
│   │   ├── dispatchSchema.js       # Dispatch tracking model
│   │   ├── formulaModal.js         # Compounding formula + mixing batch log schema
│   │   ├── inventoryModal.js       # Raw material item + inward/outward ledger schema
│   │   ├── notesModal.js           # Shop-floor notes schema
│   │   ├── orderSchema.js          # Production order schema
│   │   └── productModal.js         # Moulding/Extrusion product + transaction log schema
│   ├── router/
│   │   ├── dispatch.js             # /api/dispatch routes
│   │   ├── formula.js              # /api/formulas mixing & deduction routes
│   │   ├── inventory.js            # /api/items CRUD & ledger routes
│   │   ├── login.js                # /api/auth/signin JWT authentication route
│   │   ├── notesRouter.js          # /api/notes CRUD routes
│   │   ├── orderRouter.js          # /api/orders routes
│   │   └── productRouter.js        # /api/products CRUD & moulding log routes
│   └── test/
│       └── api.test.js             # Smoke & auth tests (node --test)
└── Frontend/
    ├── .env.example                # Frontend environment template
    ├── .gitignore                  # Frontend-specific ignores
    ├── package.json                # React scripts & dependencies
    ├── tailwind.config.js          # Tailwind CSS configuration
    ├── public/                     # Static assets, manifest.json, index.html
    └── src/
        ├── App.js                  # Application router & session state
        ├── App.test.js             # Render test suite
        ├── config/
        │   └── api.js              # Centralized REACT_APP_API_URL config
        ├── components/
        │   ├── Layout.jsx          # Shared layout wrapper
        │   ├── Navbar.jsx          # Top bar with branding & logout
        │   └── Sidebar.jsx         # Collapsible role-aware navigation sidebar
        ├── pages/
        │   ├── LoginPage.js        # Primary login screen
        │   ├── Protected.js        # Cookie token route guard
        │   ├── SignupPage.js       # Placeholder signup view
        │   ├── Admin/              # Dashboard, Orders, AddOrderAdmin, Inventory,
        │   │                       # InventoryLogging, FormulaBin, FormulaInventory,
        │   │                       # ProductBin, ProductInventory, Kanboard (Notepad)
        │   └── Worker/             # Worker Dashboard, AddOrder, Inventory,
        │                           # FormulaBin, OrderDetails, LoginPage
        └── utils/
            └── TranslationService.js # Optional Google Translate widget (en/hi/mr)
```

---

## Quick Start

### Prerequisites

- **Node.js** `>= 18` (verified on Node 26)
- **npm** `>= 9`
- **MongoDB** running locally (`mongodb://localhost:27017`) or a **MongoDB Atlas** connection string

### 1. Clone the Repository

```bash
git clone https://github.com/Ashish5180/Elastomech-master.git
cd Elastomech-master
```

### 2. Configure & Start the Backend

```bash
cd Backend
cp .env.example .env
npm install
npm run dev      # Development with nodemon (or `npm start` for production)
```

The API starts on **`http://localhost:5001`** by default. Verify with:

```bash
curl http://localhost:5001/
# {"status":"ok","service":"ElastoMech API"}
```

### 3. Configure & Start the Frontend

Open a second terminal from the repository root:

```bash
cd Frontend
cp .env.example .env
npm install
npm start
```

The React app opens at **`http://localhost:3000`** (both ports `3000` and `3001` are allowed by default in `CORS_ORIGIN`).

### 4. Local Development Login Credentials

When `ADMIN_*` / `WORKER_*` are left unset in development, the fallback credentials are:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` |
| **Worker** | `worker` | `worker123` |

> [!WARNING]
> Always override `JWT_SECRET`, `ADMIN_PASSWORD`, and `WORKER_PASSWORD` via environment variables before deploying outside localhost.

### 5. Run Tests & Production Build

```bash
# Backend tests (no live MongoDB required)
cd Backend && npm test

# Frontend tests & strict CI production build
cd Frontend && CI=true npm test && CI=true npm run build
```

---

## Environment Variables

### Backend (`Backend/.env`)

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `PORT` | No | `5001` | Port the Express server listens on |
| `NODE_ENV` | No | `development` | Runtime mode (`development` / `production` / `test`) |
| `MONGO_URI` | Yes (prod) | `mongodb://localhost:27017/ElastoMechDB` | MongoDB connection string |
| `CORS_ORIGIN` | Yes (prod) | `http://localhost:3000,http://localhost:3001` | Comma-separated allowed frontend origins |
| `JWT_SECRET` | Yes (prod) | `dev-elastomech-secret` *(dev only)* | HMAC-SHA256 secret used to sign auth tokens |
| `API_BASE_URL` | No | `http://localhost:<PORT>` | Internal API base URL used when formula mixing posts inventory deductions |
| `ADMIN_USERNAME` | No | `admin` | Admin login username |
| `ADMIN_PASSWORD` | Yes (prod) | `admin123` | Admin login password |
| `WORKER_USERNAME` | No | `worker` | Worker login username |
| `WORKER_PASSWORD` | Yes (prod) | `worker123` | Worker login password |

### Frontend (`Frontend/.env`)

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `REACT_APP_API_URL` | Yes (prod) | `http://localhost:5001` | Base URL of the deployed Backend API (no trailing slash) |

---

## REST API Reference

### Health & Authentication

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check returning `{ status: "ok", service: "ElastoMech API" }` |
| `POST` | `/api/auth/signin` | Authenticate `{ username, password, role }` and return `{ token, user }` |

### Raw Material Inventory (`/api/items`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/items` | List all raw material items (`rubber` and `chemical`) |
| `POST` | `/api/items` | Create a new raw material item |
| `GET` | `/api/items/:name` | Fetch a material and its full transaction log by name |
| `PUT` | `/api/items/:name` | Update a material's rate, quantity, or metadata by name |
| `DELETE` | `/api/items/:name` | Delete a material by name |
| `POST` | `/api/items/:name/log` | Append an inward/outward transaction and recalculate available stock |

### Formulas & Mixing Logs (`/api/formulas`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/formulas` | List all saved compounding formulas |
| `GET` | `/api/formulas/:id` | Get a single formula by ID |
| `POST` | `/api/formulas` | Create a new formula (`name`, `lotMultiplier`, `ingredients`, `totalWeight`) |
| `PUT` | `/api/formulas/:id` | Update a formula's name, lot multiplier, ingredients, and total weight |
| `DELETE` | `/api/formulas/:id` | Delete a formula by ID |
| `GET` | `/api/formulas/logs/:name` | Retrieve mixing & consumption ledger for a formula by name |
| `POST` | `/api/formulas/:id/log` | Log mixing batch(es) and auto-deduct ingredient usage from `/api/items/:name/log` |
| `POST` | `/api/formulas/:id/logformulafromproduct` | Deduct compound balance when finished product output is logged |

### Products & Moulding Logs (`/api/products`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/products` | List all product articles (`Moulding` / `Extrusion`) |
| `POST` | `/api/products` | Register a product linked to validated formula IDs and fill weights |
| `GET` | `/api/products/:id` | Fetch a single product and its transaction logs |
| `GET` | `/api/products/:id/logs` | Fetch transaction logs for a product |
| `POST` | `/api/products/:id/log` | Append a finished-goods inward/outward transaction |

### Orders, Dispatch & Notes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/orders` | List all production orders |
| `POST` | `/api/orders` | Create a new production order (`ELASTYYYYMMDD##` ID) |
| `PUT` | `/api/orders/:id` | Update status, priority, dispatch action, or manufactured/rejected quantities |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/notes` (`/:id`) | Full CRUD for persistent shift notes |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/dispatch` (`/:id`) | Scoped dispatch/item endpoints |

---

## Deployment Checklist

1. **Database**: Provision MongoDB Atlas (or managed MongoDB) and copy its connection string into `Backend/.env` (`MONGO_URI`).
2. **Backend (Render / Railway / Fly.io / VPS)**:
   - Root directory: `Backend`
   - Install command: `npm ci`
   - Start command: `npm start`
   - Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN` (your deployed frontend URL), `API_BASE_URL` (your deployed backend URL), and custom `ADMIN_*` / `WORKER_*` credentials.
3. **Frontend (Vercel / Netlify / Cloudflare Pages)**:
   - Root directory: `Frontend`
   - Build command: `npm run build`
   - Output directory: `build`
   - Set `REACT_APP_API_URL` to your deployed backend URL (e.g., `https://api.yourdomain.com`).
   - Add an SPA fallback rewrite (`/* -> /index.html`) so direct navigation to `/admin/*` or `/worker/*` routes works on page reload.

---

## Security & Architecture Roadmap

The repository is clean, environment-driven, and passes strict CI builds and smoke tests. For multi-tenant or public-internet production deployments, the following upgrades are recommended next:

- **API Auth Middleware**: Enforce JWT verification + role checks (`admin` vs `worker`) on mutating Express routes (currently authentication is enforced at sign-in and frontend route guard).
- **Database User Accounts**: Replace env-backed static credentials in `Backend/router/login.js` with a MongoDB `User` collection using `bcrypt` password hashing.
- **Transactional Stock Ledger**: Replace cross-route HTTP self-calls in `Backend/router/formula.js` with direct Mongoose service calls (or MongoDB transactions) for atomic stock deductions.
- **CRA Modernization**: `react-scripts@5` is deprecated upstream; consider migrating `Frontend/` to Vite for faster builds and zero legacy Babel warnings.
