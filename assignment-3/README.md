# Assignment 3 — Closmo: Cart, Validation and Live Data

**Student:** Muhammad Abdul Rehman Azhar (FA24-BCS-058) · **Course:** CSC336 Web Technologies

**Same reference site as Assignment 2:** Daraz Pakistan (https://www.daraz.pk/).

![Daraz homepage](daraz-homepage.jpg)

This is my Assignment 2 store made interactive with plain JavaScript (no framework). The layout, Bootstrap grid and styles are the same as in Assignment 2.

## How to run

`fetch()` does not work on a page opened by double-clicking (a `file://` address), so run the folder through a local web server:

- **VS Code:** right-click `index.html` → **Open with Live Server**, or
- **Terminal:** `python -m http.server 5500` inside `assignment-3/`, then open http://localhost:5500

If the page is opened as a file, it shows a message explaining this instead of the products. An internet connection is needed for the Bootstrap CDN.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Homepage. The product grid is empty in the HTML; JavaScript fills it from `products.json` |
| `product.html` | One page for every product: `product.html?id=3` shows product 3 |
| `cart.html` | Cart list, order summary and checkout form |
| `products.json` | The 12 products: name, price, image, description, features, specs |
| `styles.css` | My Assignment 2 CSS plus a new section at the end for the cart and checkout |
| `js/cart.js` | Shared cart logic on every page: the cart array, add / change / remove, totals, header badge |
| `js/products.js` | Shared: `loadProducts()` with `fetch`, the product card template, Add to Cart clicks |
| `js/home.js` | Homepage: builds the grid, and filters by search text and category |
| `js/product-page.js` | Product page: builds the page for the id in the URL; Add to Cart with a quantity |
| `js/cart-page.js` | Cart page: renders the items and the summary, and handles the + / − / Remove buttons |
| `js/checkout.js` | Checkout form: regular-expression validation, error messages, order confirmation |

## How each requirement is met

**Working Add to Cart (DOM + events).** Every product card's button, and the product page's Add to Cart (with a quantity from 1 to 10), calls `addToCart()`. That function adds the item to the in-memory `cart` array, or raises its quantity, and updates the badge in the header (`#cart-count`). One click listener on the grid handles all the card buttons (event delegation).

The cart array is also saved to `localStorage` after each change. Opening another page starts the JavaScript from scratch, so this is how `cart.html` can see what was added on `index.html`.

**Cart page.** `cart.html` builds everything from the `cart` array with array methods:

- `map` turns each item into a row of HTML.
- `filter` removes an item.
- `reduce` adds up the item count and the subtotal.

The − / + buttons and the quantity box change an item's quantity, and Remove deletes it. After every change `renderCart()` re-renders the list and the totals. Delivery costs Rs. 200, and it's free on orders over Rs. 2,000.

**Checkout validation (regex).** The form has `novalidate`, and `js/checkout.js` checks each field with a regular expression:

| Field | Rule | Regular expression |
| --- | --- | --- |
| Name | letters, spaces, `.` `'` `-`; 3–50 characters | `/^[A-Za-z][A-Za-z .'-]{2,49}$/` |
| Email | `name@domain.ext` | `/^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/` |
| Phone | Pakistani mobile: `03XX-XXXXXXX` or `+923XXXXXXXXX` | `/^(\+92\|0)3\d{2}-?\d{7}$/` |
| Address | 10–200 characters with at least one letter | `/^(?=[\s\S]*[A-Za-z])[\s\S]{10,200}$/` |

An invalid field turns red with a clear message under it, and `submit` is cancelled with `preventDefault()`. The order is placed only when all four fields are valid. There is no server yet, so placing the order shows a confirmation with an order number and the total, then empties the cart.

**Products from JSON (Fetch API).** The product cards are no longer written in the HTML. `loadProducts()` uses `fetch("products.json")` with `async`/`await`, checks `response.ok`, and returns the parsed array. The pages then build the cards with template literals. Errors are caught with `try`/`catch`.

The header search box (`index.html?q=watch`) and the category links (`index.html?category=Deals`) filter the same data.

## Testing

I tested in Chromium at 1280px and 375px:

- adding from the grid, the product page and related products
- the badge count on every page
- +, −, typed quantities (capped at 10) and Remove
- the totals, including the delivery fee
- empty, wrong and valid checkout entries
- search and the category filters

The browser console shows no errors on any page (screenshots in the PDF).
