// Closmo lab final: my Assignment 2 shop served by Express, with products in MongoDB.
require("dotenv").config({ quiet: true }); // reads .env into process.env

const path = require("path");
const express = require("express");

const connectDB = require("./config/db");
const productRoutes = require("./routes/products");

const app = express();
const PORT = process.env.PORT || 3000;

// EJS views live in views/
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// CSS and images from public/
app.use(express.static(path.join(__dirname, "public")));

// routes
app.use("/", productRoutes); // GET /  and  GET /products/:id

// Start listening only once the database is connected
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
