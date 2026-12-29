// ================= server/config/db.js =================
// Connects to MongoDB with Mongoose. On the very first run the products collection is empty,
// so it is filled from data/products.json (the file the Assignment 3 frontend used to fetch).

const mongoose = require("mongoose");
const Product = require("../models/Product");
const sampleProducts = require("../data/products.json");

// "closmo" is the database name. MongoDB creates it on the first write.
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/closmo";

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`MongoDB connected: ${MONGO_URI}`);
  } catch (error) {
    console.error(`Could not connect to MongoDB at ${MONGO_URI}. Is MongoDB running?`);
    console.error(error.message);
    process.exit(1); // stop: the API cannot work without the database
  }

  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(sampleProducts);
    console.log(`The products collection was empty, so ${sampleProducts.length} products were added.`);
  }
}

module.exports = connectDB;
