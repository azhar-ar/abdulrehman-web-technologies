// ================= js/products.js (index.html and product.html) =================
// Assignment 3 fetched a products.json file. Now the products live in MongoDB and come
// from the REST API of my Express server.

// GET /api/products, with optional filters, e.g. loadProducts("?category=Fashion")
async function loadProducts(query = "") {
  return apiRequest(`/api/products${query}`);
}

// GET /api/products/:id  -> one product (throws with error.status 404 if it doesn't exist)
async function loadProduct(id) {
  return apiRequest(`/api/products/${encodeURIComponent(id)}`);
}

// The message shown if the products could not be loaded (e.g. the server is not running)
function loadErrorHTML(error) {
  return `<div class="alert alert-danger">
            The products could not be loaded. ${escapeHTML(error.message)}
          </div>`;
}

// 7999 instead of 9999 -> 20 (% off)
function getDiscount(product) {
  return Math.round((1 - product.price / product.oldPrice) * 100);
}

// The HTML for one product card. product._id is the id MongoDB gave the product.
function productCardHTML(product) {
  const badge = product.oldPrice
    ? `<span class="badge bg-danger position-absolute top-0 start-0 m-2">-${getDiscount(product)}%</span>`
    : "";
  const oldPrice = product.oldPrice ? ` <del class="old-price">${formatPrice(product.oldPrice)}</del>` : "";
  const button = product.inStock
    ? `<button type="button" class="btn btn-brand btn-sm mt-auto add-to-cart" data-id="${product._id}">Add to Cart</button>`
    : `<button type="button" class="btn btn-secondary btn-sm mt-auto" disabled>Out of stock</button>`;

  return `
    <div class="col-6 col-md-4 col-lg-3">
      <article class="card h-100 product-card">
        ${badge}
        <a href="product.html?id=${product._id}">
          <img src="${product.image}" class="card-img-top" alt="${product.alt}" width="400" height="400">
        </a>
        <div class="card-body d-flex flex-column">
          <h3 class="product-name"><a href="product.html?id=${product._id}">${product.name}</a></h3>
          <p class="mb-3"><span class="price">${formatPrice(product.price)}</span>${oldPrice}</p>
          ${button}
        </div>
      </article>
    </div>`;
}

// Turns a card's Add to Cart button green with "Added ✓" for a moment
function showAdded(button) {
  const originalText = button.textContent;
  button.textContent = "Added ✓";
  button.classList.add("btn-added");
  button.disabled = true;
  setTimeout(() => {
    button.textContent = originalText;
    button.classList.remove("btn-added");
    button.disabled = false;
  }, 1200);
}

// Event delegation: ONE click listener on a container handles the Add to Cart button of
// every card inside it, even cards that were added to the page after the listener.
function handleAddToCartClicks(container, products) {
  container.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart");
    if (!button) return; // the click was somewhere else on the card
    const product = products.find((p) => p._id === button.dataset.id); // ids are text now, not numbers
    addToCart(product, 1);
    showAdded(button);
  });
}
