# Assignment 4 — Closmo: A Real Backend (API, Database and Login)

**Student:** Muhammad Abdul Rehman Azhar (FA24-BCS-058) · **Course:** CSC336 Web Technologies

**Same reference site as Assignment 2:** Daraz Pakistan (https://www.daraz.pk/).

![Daraz homepage](daraz-homepage.jpg)

In Assignment 3 my store read its products from a `products.json` file and "placed" orders only in the browser. Now it has a real backend:

- **Node.js + Express 5** REST API
- **MongoDB** database through **Mongoose** (products, users and orders are stored there)
- **User accounts** with **bcrypt**-hashed passwords
- **Token-based login (JWT)**, which protects placing an order and viewing your orders

The frontend is my Assignment 3 site, now calling the API with `fetch`, plus login, register and "My Orders" pages.

## How to run

You need **Node.js 20.19+** and **MongoDB** running locally on port 27017 (details in [`server/README.md`](server/README.md)).

```bash
cd server
npm install
npm start
```

Open **http://localhost:5000**. On the first start the server adds the 12 products to MongoDB by itself.

The frontend also works from VS Code **Live Server** (port 5500) while the server is running: it then sends its requests to `http://localhost:5000`, and the server's CORS setting allows that.

## Folders

```text
assignment-4/
├── README.md               this file
├── server/                 the backend (how to run it: server/README.md)
│   ├── server.js           Express app: middleware, routes, frontend files, errors
│   ├── config/db.js        MongoDB connection + first-run products
│   ├── models/             Product, User, Order (Mongoose schemas)
│   ├── routes/             products.js, auth.js, orders.js
│   ├── middleware/         logger.js, requireAuth.js, errors.js
│   ├── utils/token.js      create / check the JWT
│   ├── data/products.json  the 12 products (moved here from the frontend)
│   └── seed.js, package.json, .env.example
└── frontend/               the Assignment 3 site, updated
    ├── index.html, product.html, cart.html
    ├── login.html, register.html, orders.html   (new)
    ├── styles.css          the new "Executive" look (see below)
    ├── fonts/              Schibsted Grotesk + Hanken Grotesk (SIL Open Font License)
    ├── images/
    └── js/  api.js (new), products.js, cart.js, home.js, product-page.js,
             cart-page.js, checkout.js, auth-page.js (new), orders-page.js (new)
```

## The REST API

| Method and URL | Login needed | Success | Errors |
| --- | --- | --- | --- |
| `GET /api/products` | no | **200** all products. Optional filters: `?category=Fashion`, `?deals=true`, `?q=watch` | |
| `GET /api/products/:id` | no | **200** one product | **400** not a valid id · **404** no such product |
| `POST /api/auth/register` `{ name, email, password }` | no | **201** `{ token, user }` (logged in straight away) | **400** invalid name, email or password · **409** email already registered |
| `POST /api/auth/login` `{ email, password }` | no | **200** `{ token, user }` | **400** missing fields · **401** wrong email or password |
| `GET /api/auth/me` | yes | **200** the logged-in user | **401** |
| `POST /api/orders` `{ items: [{ productId, quantity }], shipping: { name, email, phone, address } }` | **yes** | **201** the saved order | **400** empty cart, bad details, quantity outside 1–10, product gone or out of stock · **401** not logged in or token expired |
| `GET /api/orders` | **yes** | **200** my orders, newest first | **401** |
| any other `/api/...` URL | | | **404** |

Every answer is JSON. A body that isn't valid JSON gets **400**; an unexpected server error gets **500** with a short message (the details only go to the server's terminal).

## How each requirement is met

**Real database instead of `products.json`.** The products are in MongoDB. `models/Product.js` has the same fields as the old JSON file, with rules: `price` is required and can't be negative, `category` must be one of the three categories. `GET /api/products` runs `Product.find(filter)`. The search box and category links are now filters on the server (`?q=`, `?category=`, `?deals=true`), not `filter()` in the browser. `GET /api/products/:id` uses `Product.findById`. The product pages use MongoDB's `_id`: `product.html?id=6765a1f0...`.

**User accounts with hashed passwords.** `POST /api/auth/register` checks the name, email and password (8+ characters) and refuses a second account with the same email. It then stores `bcrypt.hash(password, 10)`, never the password itself. `POST /api/auth/login` checks with `bcrypt.compare`. A wrong email and a wrong password get the same message, so nobody can find out which emails have accounts. Values are turned into text with `String(...)`, so a NoSQL-injection object like `{ "$ne": null }` in place of the password does not work.

**Token-based authentication (Lecture 25).** Register and login return a **JWT** signed with `JWT_SECRET`, valid for 1 hour. The frontend saves it in `localStorage` and sends it as `Authorization: Bearer <token>`. The `requireAuth` middleware checks it with `jwt.verify` and sets `req.user`; a missing, changed or expired token gets **401**. It protects `POST /api/orders` and `GET /api/orders`.

**Orders tied to the logged-in user.** `POST /api/orders` receives only product ids and quantities from the cart. For each item the server loads the product from MongoDB and uses **its** price, so a user can't change prices. It checks quantities (1–10) and stock, and checks the delivery details with the same regular expressions as the checkout form. It then works out the subtotal and delivery fee (Rs. 200, free over Rs. 2,000) and saves an `Order` with `user: req.user.id`. `GET /api/orders` only returns orders whose `user` is the logged-in user.

**Status codes.** 200, 201, 400, 401, 404, 409 and 500, as in the table above.

**Custom middleware (Lectures 18–21).**

1. `middleware/logger.js` prints every API request with its status and time, e.g. `POST /api/orders 201 - 4 ms`.
2. `middleware/requireAuth.js` is the auth check.
3. `middleware/errors.js` has the 404 handler and the 4-argument error handler.

**Frontend calls the real API with `fetch`.** `js/api.js` has one helper, `apiRequest()`. It calls `fetch`, adds the token when asked, turns the answer into JSON, and throws an error with the server's message for any 4xx/5xx status, so every page can show that message. The pages:

- Home builds its grid from `GET /api/products`.
- The product page uses `GET /api/products/:id`; an unknown id shows "Product not found".
- The cart is still kept in `localStorage` until checkout.
- Place Order sends `POST /api/orders`. If you're not logged in, the cart page asks you to log in or register, then brings you back with the cart still there. An expired token logs you out and asks you to log in again.
- The header shows **Login**, or your name (a link to **My Orders**) and **Logout**.

**Login and register pages.** `login.html` and `register.html` share `js/auth-page.js`. It checks the fields in the browser first, then calls the API and shows the server's message (e.g. 401, 409) on the page.

**New look.** For this assignment I also redesigned the site with an "Executive" theme. It is built from the design system of my startup Evclave (evclave.com):

- oxblood (`#3d0003`) for the brand, buttons, prices, top strip and footer, a gold accent (`#d99a2b`) and off-white surfaces (`#f6f6f4`)
- Schibsted Grotesk for headings and Hanken Grotesk for text, stored in `frontend/fonts/` and loaded with `@font-face`, so no CDN is needed
- every colour is a CSS variable in `:root`; Bootstrap's own variables (`--bs-body-bg`, `--bs-link-color`, `--bs-danger-rgb`, ...) point to them, so Bootstrap's parts follow the theme too
- a Closmo logo I drew in SVG: an oxblood shopping bag with a gold handle and a "c" cut into it (`frontend/images/logo.svg`, and `logo-light.svg` for the dark footer). It is also the browser tab icon
- square, uppercase buttons; square product cards and tiles; rounded panels (forms, cart summary, orders) with a soft shadow
- a full-width hero with a "Deal of the week" card, and a row of four promises that overlaps the hero

The JavaScript is unchanged. In the HTML, the home page's hero and section headings changed, and every page got the new logo.

## Testing

I tested every route with `curl`, and the pages in Chromium at 1280px and 375px:

- the product list, the filters, one product, a bad id (400) and a missing id (404)
- register: success (201), invalid input (400), duplicate email (409)
- login: success (200) and a wrong password (401)
- placing an order logged out (asks to log in), without a token (401), with a changed token (401), and with bad quantities, a bad phone number, an out-of-stock product (400) and a correct order (201). A price sent by the browser is ignored.
- My Orders: each user sees only their own orders
- the same flows from Live Server (port 5500), through CORS

The completion PDF has screenshots of the API calls in the browser's Network tab.
