// Pages that show products: the home page (with my A4 category / deals / search filters)
// and one product page.
const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// GET /   (also /?category=Fashion, /?category=Deals, /?q=watch)
router.get("/", async (req, res) => {
  const category = String(req.query.category || "");
  const searchText = String(req.query.q || "").trim();

  const filter = {}; // empty filter = every product
  if (category === "Deals") filter.oldPrice = { $exists: true }; // only products on sale
  else if (category) filter.category = category;
  if (searchText) {
    // escape characters like ( or . so they are searched as plain text
    const safeText = searchText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.name = { $regex: safeText, $options: "i" }; // name contains the text, any case
  }

  const products = await Product.find(filter).sort({ createdAt: 1 }); // in the order they were seeded
  const filtered = Boolean(category || searchText);

  res.render("index", {
    title: "Closmo | Online Shopping in Pakistan",
    products,
    filtered,
    searchText,
    heading: searchText ? `Results for "${searchText}"` : category || "Featured Products",
    activeNav: searchText ? "" : category || "Home", // which navbar link is highlighted
  });
});

// GET /products/:id  -> one product
router.get("/products/:id", async (req, res) => {
  const { id } = req.params;

  // "abc" is not a valid MongoDB id: findById would throw a CastError, so check first.
  // A valid id that no product has gives null. Both cases show the same 404 page.
  const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;

  if (!product) {
    return res.status(404).render("404", {
      title: "Product not found | Closmo",
      heading: "Product not found",
      message: "This product does not exist or is no longer available.",
    });
  }

  res.render("product", { title: `${product.name} | Closmo`, product });
});

module.exports = router;
