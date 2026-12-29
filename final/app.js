// Closmo lab final: my Assignment 2 shop served by Express, with products in MongoDB.
require("dotenv").config({ quiet: true }); // reads .env into process.env

const path = require("path");
const express = require("express");

const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errors");
const productRoutes = require("./routes/products");
const { Q, T } = require("./config/shop");

const app = express();
const PORT = process.env.PORT || 3000;

// EJS views live in views/
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Available in every view: prices with two decimals, e.g. 2890 -> "Rs. 2,890.00"
app.locals.formatPrice = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
app.locals.maxQty = Q;           // the quantity limit, for the product page
app.locals.freeShippingFrom = T; // for the "Free delivery" line in the header

// CSS and images from public/
app.use(express.static(path.join(__dirname, "public")));

// routes
app.use("/", productRoutes); // GET /  and  GET /products/:id

// last: unknown URLs, then errors
app.use(notFound);
app.use(errorHandler);

// Start listening only once the database is connected
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
