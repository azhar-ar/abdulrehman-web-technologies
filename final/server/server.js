// ================= server/server.js =================
// Starts the backend: an Express server with a REST API, connected to MongoDB.
// Order matters: Express runs the app.use() lines from top to bottom for every request.

const path = require("path");
// Read the settings in server/.env (PORT, MONGO_URI, JWT_SECRET) into process.env.
// This must come first, before the files that use those settings are loaded.
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const logger = require("./middleware/logger");
const { notFound, errorHandler } = require("./middleware/errors");

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- 1. Middleware that runs before the routes ----------

// My own middleware: prints one line per API request, e.g. "POST /api/orders 201 - 35 ms"
app.use("/api", logger);

// CORS: lets the frontend call the API when it is opened with VS Code Live Server (port 5500).
// Only these two addresses are allowed, not every website.
app.use(cors({ origin: ["http://localhost:5500", "http://127.0.0.1:5500"] }));

// Reads a JSON request body (sent by fetch with Content-Type: application/json) into req.body
app.use(express.json());

// ---------- 2. The REST API ----------
app.use("/api/products", require("./routes/products"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/orders", require("./routes/orders"));

// ---------- 3. The frontend ----------
// Serves ../frontend (HTML, CSS, JS, images), so http://localhost:5000 opens the shop
app.use(express.static(path.join(__dirname, "..", "frontend")));

// ---------- 4. Not found + errors (must be last) ----------
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB first, and only then start accepting requests
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
