// One document in the "products" collection.
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 }, // optional: price before the sale, for the "-20%" badge on my cards
    category: {
      type: String,
      required: true,
      enum: ["Fashion", "Electronics", "Home and Kitchen"], // the same three categories as my navbar
    },
    image: String,       // path inside public/, e.g. "/images/kurta.svg"
    description: String,
    stock: { type: Number, min: 0, default: 10 },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Product", productSchema);
