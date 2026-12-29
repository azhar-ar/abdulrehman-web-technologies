// ================= server/routes/products.js =================
// Mounted at /api/products in server.js. Anyone can read products (no login needed).

const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// GET /api/products               -> all products
// GET /api/products?category=Fashion  |  ?deals=true  |  ?q=watch   (filters; they can be combined)
router.get("/", async (req, res) => {
  const filter = {}; // an empty filter matches every product

  if (req.query.category) {
    filter.category = String(req.query.category);
  }
  if (req.query.deals === "true") {
    filter.oldPrice = { $exists: true }; // only products that have an old price, i.e. are on sale
  }
  if (req.query.q) {
    // Search by name, ignoring case. Special regex characters like ( or . are escaped,
    // so the search text is matched as plain text.
    const text = String(req.query.q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.name = { $regex: text, $options: "i" };
  }

  const products = await Product.find(filter);
  res.status(200).json(products);
});

// GET /api/products/:id   -> one product, e.g. /api/products/6765a1f0c2d4e8b1a3f09c11
router.get("/:id", async (req, res) => {
  // 400 Bad Request: the id is not even in MongoDB's id format
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "That is not a valid product id." });
  }

  const product = await Product.findById(req.params.id);

  // 404 Not Found: a valid id, but no product has it
  if (!product) {
    return res.status(404).json({ message: "Product not found." });
  }
  res.status(200).json(product);
});

module.exports = router;
