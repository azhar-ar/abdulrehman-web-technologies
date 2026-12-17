// ================= js/products.js (index.html and product.html) =================
// The product list is no longer typed into the HTML. It lives in products.json and is
// loaded with the Fetch API, then each page builds its HTML from that data.

// fetch() returns a Promise. await waits for it without freezing the page.
async function loadProducts() {
  const response = await fetch("products.json");
  if (!response.ok) {
    throw new Error(`products.json could not be loaded (HTTP ${response.status})`);
  }
  return response.json(); // turns the JSON text into an array of objects
}

// The message shown if products.json can't be loaded, e.g. when the page is opened by
// double-clicking the file (file://), where browsers block fetch.
function loadErrorHTML() {
  return `<div class="alert alert-danger">
            The products could not be loaded. Open the site through a local web server
            (for example VS Code's Live Server), not by double-clicking the HTML file.
          </div>`;
}

// 7999 instead of 9999 -> 20 (% off)
function getDiscount(product) {
  return Math.round((1 - product.price / product.oldPrice) * 100);
}

// The HTML for one product card: the same markup as the hand-written cards in Assignment 2,
// now filled in from a product object with a template literal.
function productCardHTML(product) {
  const badge = product.oldPrice
    ? `<span class="badge bg-danger position-absolute top-0 start-0 m-2">-${getDiscount(product)}%</span>`
    : "";
  const oldPrice = product.oldPrice ? ` <del class="old-price">${formatPrice(product.oldPrice)}</del>` : "";
  const button = product.inStock
    ? `<button type="button" class="btn btn-brand btn-sm mt-auto add-to-cart" data-id="${product.id}">Add to Cart</button>`
    : `<button type="button" class="btn btn-secondary btn-sm mt-auto" disabled>Out of stock</button>`;

  return `
    <div class="col-6 col-md-4 col-lg-3">
      <article class="card h-100 product-card">
        ${badge}
        <a href="product.html?id=${product.id}">
          <img src="${product.image}" class="card-img-top" alt="${product.alt}" width="400" height="400">
        </a>
        <div class="card-body d-flex flex-column">
          <h3 class="product-name"><a href="product.html?id=${product.id}">${product.name}</a></h3>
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
    const product = products.find((p) => p.id === Number(button.dataset.id));
    addToCart(product, 1);
    showAdded(button);
  });
}
