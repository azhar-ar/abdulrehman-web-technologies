// Closmo lab final: my Assignment 2 shop served by Express, with products in MongoDB
// and a shopping cart in the server-side session.
require("dotenv").config({ quiet: true }); // reads .env into process.env (first, before anything uses it)

const path = require("path");
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");

const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const setLocals = require("./middleware/setLocals");
const { notFound, errorHandler } = require("./middleware/errors");
const productRoutes = require("./routes/products");
const { Q, T } = require("./config/shop");
const cartRoutes = require("./routes/cart");

if (!process.env.SESSION_SECRET) {
  console.error("SESSION_SECRET is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// EJS views live in views/
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Available in every view: prices with two decimals, e.g. 2890 -> "Rs. 2,890.00"
app.locals.formatPrice = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
app.locals.maxQty = Q;           // the quantity limit, for the product page
app.locals.freeShippingFrom = T; // for the "Free delivery" line in the header

// ---------- middleware, in the order every request goes through them ----------
app.use(requestLogger);                                  // 1. log every request (Task 7)
app.use(express.static(path.join(__dirname, "public"))); // 2. CSS and images from public/
app.use(express.urlencoded({ extended: false }));        // 3. form fields -> req.body

app.use(                                                 // 4. the session (Task 4)
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,          // JavaScript in the page cannot read the cookie
      sameSite: "lax",         // not sent with forms posted from other websites
      maxAge: 60 * 60 * 1000,  // one hour, in milliseconds
    },
  })
);
app.use(flash());                                        // 5. req.flash() for one-time messages
app.use(setLocals);                                      // 6. cartCount + flash for the header (Task 7)

// ---------- routes ----------
app.use("/", productRoutes);  // GET /  and  GET /products/:id
app.use("/cart", cartRoutes); // GET /cart and the POST /cart/... forms

// ---------- last: unknown URLs, then errors ----------
app.use(notFound);
app.use(errorHandler);

// Start listening only once the database is connected
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
