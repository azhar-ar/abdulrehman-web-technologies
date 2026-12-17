// ================= lab-4/server.js =================
// A minimal Express server with exactly ONE route: GET /api/products.
// It answers with a hardcoded array of products as JSON and status 200.
//
// Run it:   npm install   (once)
//           npm start
// Then open http://localhost:3000 for the page, or http://localhost:3000/api/products for the raw JSON.

const path = require("path");
const express = require("express");

const app = express();
const PORT = 3000;

// Hardcoded for this lab (Assignment 4 keeps the products in MongoDB instead)
const products = [
  { id: 1, name: "Embroidered Lawn Kurta", category: "Fashion", price: 2890, inStock: true },
  { id: 2, name: "Wireless Earbuds", category: "Electronics", price: 3499, inStock: true },
  { id: 3, name: "Classic Smartwatch", category: "Electronics", price: 7999, inStock: true },
  { id: 4, name: "Running Shoes", category: "Fashion", price: 5600, inStock: true },
  { id: 5, name: "Ceramic Mug 350 ml", category: "Home and Kitchen", price: 899, inStock: true },
  { id: 6, name: "Leather Wallet", category: "Fashion", price: 1999, inStock: false },
];

// The one route. res.json() turns the array into JSON text and sets
// Content-Type: application/json; status(200) is "OK".
app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

// Not a route: middleware that sends the files in public/ as they are,
// so http://localhost:3000 opens public/index.html (the page that fetches the route above).
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
