// ================= server/seed.js =================
// Optional: "npm run seed" deletes all products and loads the 12 from data/products.json again.
// (The server already does this by itself on its first run, when the collection is empty.)
// Users and orders are not touched.

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

const mongoose = require("mongoose");
const Product = require("./models/Product");
const sampleProducts = require("./data/products.json");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/closmo";

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log(`Products reset: ${sampleProducts.length} products in ${MONGO_URI}`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
