// npm run seed: deletes every product, then inserts exactly P (= 11) products.
// Safe to run again and again: deleteMany first means there are never duplicates.
require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");
const { P } = require("./config/shop");

const products = [
  {
    name: "Embroidered Lawn Kurta",
    price: 2890,
    oldPrice: 3600,
    category: "Fashion",
    image: "/images/kurta.svg",
    description: "A breathable purple lawn kurta with fine embroidery on the neckline and sleeves, cut for everyday summer wear.",
    stock: 15,
  },
  {
    name: "Wireless Earbuds",
    price: 3499,
    category: "Electronics",
    image: "/images/earbuds.svg",
    description: "Bluetooth 5.3 earbuds with touch controls, clear calls and up to 24 hours of playback with the charging case.",
    stock: 20,
  },
  {
    name: "Classic Smartwatch",
    price: 7999,
    oldPrice: 9999,
    category: "Electronics",
    image: "/images/smartwatch.svg",
    description: "A lightweight smartwatch with a bright 1.4-inch screen, heart-rate tracking and up to seven days of battery life.",
    stock: 12,
  },
  {
    name: "Running Shoes",
    price: 5600,
    category: "Fashion",
    image: "/images/shoes.svg",
    description: "Cushioned running shoes with a breathable mesh upper and a grippy rubber sole for road and treadmill runs.",
    stock: 8,
  },
  {
    name: "Everyday Backpack",
    price: 4250,
    oldPrice: 4999,
    category: "Fashion",
    image: "/images/backpack.svg",
    description: "A water-resistant grey backpack with a padded 15-inch laptop sleeve and a quick-access front pocket.",
    stock: 10,
  },
  {
    name: "Polarized Sunglasses",
    price: 1799,
    category: "Fashion",
    image: "/images/sunglasses.svg",
    description: "Polarized lenses that cut road glare, with full UV400 protection and a light, flexible frame.",
    stock: 25,
  },
  {
    name: "Study Desk Lamp",
    price: 2150,
    category: "Home and Kitchen",
    image: "/images/lamp.svg",
    description: "An LED desk lamp with three brightness levels and a bendable neck, easy on the eyes for late-night study.",
    stock: 4, // fewer than Q (6), so the stock limit applies here
  },
  {
    name: "Ceramic Mug 350 ml",
    price: 899,
    category: "Home and Kitchen",
    image: "/images/mug.svg",
    description: "A sturdy green ceramic mug for tea or coffee. Microwave and dishwasher safe.",
    stock: 30,
  },
  {
    name: "Steel Water Bottle 1 L",
    price: 1450,
    category: "Home and Kitchen",
    image: "/images/bottle.svg",
    description: "A double-walled stainless steel bottle that keeps water cold for 24 hours and tea hot for 12.",
    stock: 18,
  },
  {
    name: "Over-Ear Headphones",
    price: 6299,
    oldPrice: 7499,
    category: "Electronics",
    image: "/images/headphones.svg",
    description: "Comfortable over-ear headphones with deep bass, soft ear cushions and 40 hours of wireless playback.",
    stock: 6,
  },
  {
    name: "Leather Wallet",
    price: 1999,
    category: "Fashion",
    image: "/images/wallet.svg",
    description: "A slim brown genuine-leather wallet with six card slots and a note compartment.",
    stock: 0, // out of stock, to show "Out of stock"
  },
];

async function seed() {
  if (products.length !== P) {
    throw new Error(`Expected exactly ${P} products, found ${products.length}.`);
  }

  await connectDB();
  const removed = await Product.deleteMany({});           // 1. empty the collection
  const inserted = await Product.insertMany(products);    // 2. insert the P products
  console.log(`Removed ${removed.deletedCount} old products and added ${inserted.length}.`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error("Seeding failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
