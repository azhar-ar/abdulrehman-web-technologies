// ================= server/models/Product.js =================
// The shape of one product in the "products" collection. Same fields as the old products.json;
// MongoDB adds a unique _id to every product (used in product.html?id=...).

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ["Electronics", "Fashion", "Home and Kitchen"] },
    brand: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 }, // only for products on sale (the Deals page)
    image: { type: String, required: true },
    alt: { type: String, default: "" },
    inStock: { type: Boolean, default: true },
    description: String,
    features: [String],
    specs: [{ label: String, value: String, _id: false }],
    warranty: String,
  },
  { timestamps: true } // adds createdAt and updatedAt
);

module.exports = mongoose.model("Product", productSchema);
