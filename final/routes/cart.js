// The shopping cart. It lives in the server-side session: req.session.cart is an
// array of { productId, qty }. The browser only holds the session id cookie.
const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { Q, T, SHIPPING_FEE } = require("../config/shop");

const router = express.Router();

// ---------- helpers ----------

// The cart array, created the first time it is needed
function getCart(req) {
  if (!req.session.cart) req.session.cart = [];
  return req.session.cart;
}

// findById that returns null for an invalid id instead of throwing
async function findProduct(id) {
  return mongoose.isValidObjectId(id) ? Product.findById(id) : null;
}

// Where "redirect back" goes: the page the form was on (only its path, so we never leave our site)
function backTo(req) {
  try {
    const url = new URL(req.get("Referer"));
    return url.pathname + url.search;
  } catch {
    return "/";
  }
}

// The real limit for one product: Q from my roll number, or the stock if that is lower
function limitFor(product) {
  return Math.min(Q, product.stock);
}

function limitMessage(product) {
  return `You can have at most ${limitFor(product)} of "${product.name}" in your cart (limit ${Q} per product, ${product.stock} in stock).`;
}

// ---------- Task 4: add to cart ----------

// POST /cart/add/:id   (cards send no qty = 1; the product page sends qty)
router.post("/add/:id", async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) {
    req.flash("error", "That product does not exist.");
    return res.redirect(backTo(req));
  }
  if (product.stock <= 0) {
    req.flash("error", `"${product.name}" is out of stock.`);
    return res.redirect(backTo(req));
  }

  const qty = req.body.qty === undefined ? 1 : Number.parseInt(req.body.qty, 10);
  if (!Number.isInteger(qty) || qty < 1) {
    req.flash("error", "Please choose a quantity of 1 or more.");
    return res.redirect(backTo(req));
  }

  const cart = getCart(req);
  const item = cart.find((entry) => entry.productId === product.id);
  const newQty = (item ? item.qty : 0) + qty;

  // over the limit: add nothing at all
  if (newQty > limitFor(product)) {
    req.flash("error", limitMessage(product));
    return res.redirect(backTo(req));
  }

  if (item) item.qty = newQty;
  else cart.push({ productId: product.id, qty });

  req.flash("success", `${product.name} added to cart`);
  res.redirect(backTo(req)); // post/redirect/get: a page refresh won't add it again
});

// ---------- Task 5: cart page ----------

// GET /cart
router.get("/", async (req, res) => {
  const cart = getCart(req);

  // ONE query for all the products in the cart
  const ids = cart.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: ids } });

  // one row per cart entry: the product, the quantity and the line total
  const items = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return { product, qty: item.qty, lineTotal: product.price * item.qty };
  });

  // all totals are calculated here on the server, with array methods
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const freeShipping = subtotal >= T;
  const shipping = freeShipping ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const amountForFree = T - subtotal; // only shown while it is above 0

  res.render("cart", {
    title: "Your Cart | Closmo",
    items,
    subtotal,
    freeShipping,
    shipping,
    total,
    amountForFree,
  });
});

module.exports = router;
