// ================= server/models/Order.js =================
// One order, tied to the user who placed it.

const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    // The name and price are copied in at checkout, so the order still shows what the
    // customer paid even if the product's price changes later.
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 10 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    // ref: "User" = this field holds a user's _id (a reference to the users collection)
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: {
      type: [orderItemSchema],
      validate: [(items) => items.length > 0, "An order needs at least one item."],
    },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
    shipping: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
    },
    status: { type: String, enum: ["Pending", "Shipped", "Delivered", "Cancelled"], default: "Pending" },
  },
  { timestamps: true } // createdAt = when the order was placed
);

module.exports = mongoose.model("Order", orderSchema);
