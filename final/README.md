# CSC336 Lab Final: Closmo served from Express and MongoDB

**Name:** Muhammad Abdul Rehman Azhar
**Roll number:** FA24-BCS-058

## My personal numbers

| Number | Formula | Value | Used in |
| --- | --- | --- | --- |
| N | last two digits of FA24-BCS-058 | **58** | `config/shop.js` |
| P | (N mod 5) + 8 = 3 + 8 | **11** products seeded | `seed.js` |
| Q | (N mod 5) + 3 = 3 + 3 | **6** = most of one product in a cart | `routes/cart.js` |
| T | N x 100 | **Rs. 5,800** = free shipping from here | `routes/cart.js` |

All four live in `config/shop.js`, so changing N there changes every limit in the app.

This is my Assignment 4 site (Closmo, reference site Daraz; Executive theme with my own logo, Schibsted Grotesk and Hanken Grotesk fonts, Bootstrap 5.3.3), continued as the instructor allowed. It keeps the same header, logo, navigation, product cards, footer and styling, now rendered on the server with EJS, with products in MongoDB and a cart in the server-side session.

## How to run

You need Node.js 20.19 or newer and a running MongoDB (local `mongod` or Atlas).

1. Copy `.env.example` to `.env` and fill it in:

   | Variable | Example | What it is |
   | --- | --- | --- |
   | `PORT` | `3000` | Port for the server (3000 if not set) |
   | `MONGO_URI` | `mongodb://127.0.0.1:27017/closmo-final` | The MongoDB database |
   | `SESSION_SECRET` | any long random text | Signs the session cookie |

2. Install, seed and start:

   ```
   npm install
   npm run seed
   npm start
   ```

3. Open http://localhost:3000

`npm run seed` deletes all products and inserts exactly 11 again, so it is safe to run more than once.

## Routes

| Method and path | What it does |
| --- | --- |
| `GET /` | Home page; product cards from `Product.find()`, or "No products available" |
| `GET /?category=Fashion`, `/?category=Deals`, `/?q=watch` | The same page filtered by category, sale items or name (my A4 navigation links) |
| `GET /products/:id` | Product page from `findById`; invalid or unknown id shows a 404 "Product not found" page |
| `POST /cart/add/:id` | Adds 1 (card) or the chosen quantity (product page), max Q = 6 and never above stock, then redirects back with a flash message |
| `GET /cart` | Cart page; loads all cart products with one `$in` query; subtotal, shipping (Rs. 200 or Free from Rs. 5,800) and total |
| `POST /cart/update/:id` | Changes the quantity with the same limits; 0 or less removes the item |
| `POST /cart/remove/:id` | Removes one product from the cart |
| `POST /cart/clear` | Empties the cart |
| any other URL | Styled 404 "Page not found" page |
| any error | Logged on the server; generic 500 page for the user |

## Middleware order (`app.js`)

1. `requestLogger` (mine): prints method, URL, status and time in ms when each response finishes
2. `express.static("public")`: CSS and images
3. `express.urlencoded()`: form fields into `req.body`
4. `express-session`: cookie is httpOnly, SameSite=Lax, expires after 1 hour; secret from `.env`
5. `connect-flash`: one-time messages
6. `setLocals` (mine): `res.locals.cartCount` and `res.locals.flash` for the header
7. Routes: `routes/products.js`, `routes/cart.js`
8. `notFound` (404), then `errorHandler` (4 parameters, 500)

## Files I changed (compared with the baseline copy of Assignment 4)

**Moved or converted**

- `frontend/styles.css` → `public/styles.css` (unchanged, plus a "Lab final additions" section at the end for flash messages, empty states, the cart quantity box and error pages)
- `frontend/fonts/` → `public/fonts/`, `frontend/images/` → `public/images/` (unchanged)
- `frontend/index.html` → `views/index.ejs` (header and footer moved to partials; the product cards are now built by an EJS loop over the database products instead of by JavaScript)
- `frontend/product.html` → `views/product.ejs` (now rendered on the server from the database)
- `frontend/cart.html` → `views/cart.ejs` (cart from the session, totals worked out on the server)

**Removed**

- `server/` (my Assignment 4 REST API with JWT login): replaced by `app.js`, `routes/`, `models/` and `middleware/` at the top of `final/`, as the exam asks
- `frontend/js/` (client-side rendering and the localStorage cart are not needed any more: the pages and the cart are on the server now)
- `frontend/login.html`, `frontend/register.html`, `frontend/orders.html` (login is not part of the final)
- `Assignment4_AbdulRehmanAzhar_FA24-BCS-058.pdf` (the folder may hold only the final PDF)

**New**

- `app.js`, `seed.js`, `package.json`, `package-lock.json`, `.env.example`, `.gitignore`
- `config/db.js` (Mongoose connection), `config/shop.js` (N, P, Q, T)
- `models/Product.js`
- `routes/products.js`, `routes/cart.js`
- `middleware/requestLogger.js`, `middleware/setLocals.js`, `middleware/errors.js`
- `views/partials/header.ejs`, `views/partials/footer.ejs`, `views/404.ejs`, `views/500.ejs`
- `README.md` (this file, replacing the Assignment 4 README), `FA24-BCS-058-final.pdf`

## AI tools used

Claude (Anthropic) helped write and test the code; I reviewed every file and can explain each part.
