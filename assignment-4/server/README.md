# Closmo server (Assignment 4 backend)

Node.js + Express 5 REST API, connected to **MongoDB** with Mongoose.

## What it expects

- **Node.js 20.19 or newer** (needed by Mongoose 9). Check with `node -v`.
- **MongoDB** running on this computer at `mongodb://127.0.0.1:27017` (the default port of a local MongoDB install, or MongoDB Compass's local server). The database is called `closmo`; MongoDB creates it by itself on the first run.
  To use MongoDB Atlas or another address instead, set `MONGO_URI` in `.env`.

## How to run

```bash
cd server
npm install        # once: installs express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv
npm start          # or: npm run dev  (restarts by itself when a file is saved)
```

Then open **http://localhost:5000**. The server also serves the frontend, so this one command runs the whole shop.

On the first start the `products` collection is empty, so the server adds the 12 products from `data/products.json` by itself. `npm run seed` resets the products to those 12 at any time (users and orders are kept).

## Settings (`.env`, optional)

Copy `.env.example` to `.env` to change them. Without a `.env` file these defaults are used:

| Name | Default | Meaning |
| --- | --- | --- |
| `PORT` | `5000` | Port of the server |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/closmo` | Where MongoDB is |
| `JWT_SECRET` | a development secret (with a warning) | Key that signs the login tokens; use a long random string |
| `JWT_EXPIRES_IN` | `1h` | How long a login lasts |

`.env` is in `.gitignore`, so secrets are never committed.

## Files

| File | Job |
| --- | --- |
| `server.js` | Creates the app: middleware, routes, static frontend, 404 and error handler, then starts listening |
| `config/db.js` | Connects to MongoDB; adds the sample products on the first run |
| `models/` | Mongoose schemas: `Product`, `User`, `Order` |
| `routes/products.js` | `GET /api/products`, `GET /api/products/:id` |
| `routes/auth.js` | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| `routes/orders.js` | `POST /api/orders`, `GET /api/orders` (both need login) |
| `middleware/logger.js` | Custom middleware: logs every API request with its status code and time |
| `middleware/requireAuth.js` | Custom middleware: checks the `Authorization: Bearer <token>` header (401 if missing or invalid) |
| `middleware/errors.js` | 404 for unknown routes, and the error handler (400 for bad JSON, 500 otherwise) |
| `utils/token.js` | Creates and checks the JWT |
| `seed.js` | `npm run seed`: resets the products |
| `data/products.json` | The 12 products from Assignment 3 |
