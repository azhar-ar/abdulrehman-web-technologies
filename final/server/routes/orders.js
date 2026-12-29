// ================= server/routes/orders.js =================
// Mounted at /api/orders in server.js. Both routes are protected by requireAuth:
// only a logged-in user can place an order or see their orders.

const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

const MAX_QUANTITY = 10;
const DELIVERY_FEE = 200;
const FREE_DELIVERY_OVER = 2000;

// The same rules as the checkout form's regular expressions. The server checks again,
// because anyone can send a request without using our form.
const shippingRules = {
  name: { pattern: /^[A-Za-z][A-Za-z .'-]{2,49}$/, message: "Please enter a valid full name." },
  email: { pattern: /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/, message: "Please enter a valid email address." },
  phone: { pattern: /^(\+92|0)3\d{2}-?\d{7}$/, message: "Please enter a Pakistani mobile number: 03XX-XXXXXXX." },
  address: { pattern: /^(?=[\s\S]*[A-Za-z])[\s\S]{10,200}$/, message: "Please enter your full delivery address." },
};

// POST /api/orders   (logged in only)
// body: { items: [{ productId, quantity }], shipping: { name, email, phone, address } }
router.post("/", requireAuth, async (req, res) => {
  const { items, shipping = {} } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty." });
  }

  // Check the delivery details
  const cleanShipping = {};
  for (const [field, rule] of Object.entries(shippingRules)) {
    const value = String(shipping[field] || "").trim();
    if (!rule.pattern.test(value)) {
      return res.status(400).json({ message: rule.message });
    }
    cleanShipping[field] = value;
  }

  // Check every item and look up its real price in the database
  const orderItems = [];
  for (const item of items) {
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return res.status(400).json({ message: `Each quantity must be from 1 to ${MAX_QUANTITY}.` });
    }

    const product = mongoose.isValidObjectId(item.productId) ? await Product.findById(item.productId) : null;
    if (!product) {
      return res.status(400).json({ message: "A product in your cart is no longer available. Please remove it." });
    }
    if (!product.inStock) {
      return res.status(400).json({ message: `${product.name} is out of stock. Please remove it from your cart.` });
    }

    // The price comes from the database, never from the browser, so it can't be changed by the user
    orderItems.push({ product: product._id, name: product.name, price: product.price, quantity });
  }

  // The totals are worked out on the server too (same delivery rule as the cart page)
  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal > FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;

  const order = await Order.create({
    user: req.user.id, // from the token (requireAuth), so the order is tied to the logged-in user
    items: orderItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    shipping: cleanShipping,
  });

  // 201 Created: a new order record now exists
  res.status(201).json(order);
});

// GET /api/orders   (logged in only)  -> the logged-in user's own orders, newest first
router.get("/", requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json(orders);
});

module.exports = router;
