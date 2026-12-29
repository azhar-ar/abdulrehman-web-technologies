// Pages that show products: the home page and one product page.
const express = require("express");

const router = express.Router();

// GET /  -> home page (the products come from the database in Task 3)
router.get("/", (req, res) => {
  res.render("index", { title: "Closmo | Online Shopping in Pakistan" });
});

// GET /products/:id  -> product page (still my fixed Assignment 2 page until Task 3)
router.get("/products/:id", (req, res) => {
  res.render("product", { title: "Classic Smartwatch | Closmo" });
});

module.exports = router;
