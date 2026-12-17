// ================= js/product-page.js (product.html only) =================
// One product.html works for every product: product.html?id=<MongoDB id> shows that product.
// It asks the API for just that product (GET /api/products/:id) and builds the page from it.

const detail = document.getElementById("product-detail");
const productId = new URLSearchParams(window.location.search).get("id") || "";

function notFoundHTML() {
  return `<div class="text-center py-5">
      <h1 class="h3">Product not found</h1>
      <p class="text-muted">This product may have been removed.</p>
      <a class="btn btn-brand" href="index.html">Back to all products</a>
    </div>`;
}

async function initProductPage() {
  if (!productId) {
    detail.innerHTML = notFoundHTML(); // product.html without ?id=
    return;
  }

  let product;
  try {
    product = await loadProduct(productId);
  } catch (error) {
    // 400 (not a valid id) or 404 (no such product): a friendly "not found" page
    if (error.status === 400 || error.status === 404) {
      detail.innerHTML = notFoundHTML();
    } else {
      console.error(error);
      detail.innerHTML = loadErrorHTML(error);
    }
    return;
  }

  // Up to 4 other products from the same category: GET /api/products?category=...
  // If this second request fails, the page is still shown, just without them.
  let related = [];
  try {
    const sameCategory = await loadProducts(`?category=${encodeURIComponent(product.category)}`);
    related = sameCategory.filter((p) => p._id !== product._id).slice(0, 4);
  } catch (error) {
    console.error(error);
  }

  document.title = `${product.name} | Closmo`;
  detail.innerHTML = productDetailHTML(product, related);

  // Add to Cart with the chosen quantity
  const form = document.getElementById("add-form");
  const quantityInput = document.getElementById("quantity");
  const message = document.getElementById("add-message");

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // the cart is kept in the browser until checkout; JavaScript handles it
    const quantity = Number(quantityInput.value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      quantityInput.classList.add("is-invalid");
      message.className = "small text-danger mt-2 mb-0";
      message.textContent = `Choose a quantity from 1 to ${MAX_QUANTITY}.`;
      return;
    }
    quantityInput.classList.remove("is-invalid");
    addToCart(product, quantity);
    const inCart = cart.find((item) => item.id === product._id).quantity;
    message.className = "small text-success fw-semibold mt-2 mb-0";
    message.innerHTML = `<i class="bi bi-check-circle-fill" aria-hidden="true"></i> Added to your cart
      (${inCart} in cart). <a href="cart.html">View cart</a>`;
  });

  // The related products' cards have their own Add to Cart buttons
  handleAddToCartClicks(document.getElementById("related-grid"), related);
}

function productDetailHTML(product, related) {
  const discount = product.oldPrice ? getDiscount(product) : 0;
  const stock = product.inStock
    ? `<p class="text-success fw-semibold small"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> In stock</p>`
    : `<p class="text-danger fw-semibold small"><i class="bi bi-x-circle-fill" aria-hidden="true"></i> Out of stock</p>`;

  return `
    <nav aria-label="breadcrumb">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.html">Home</a></li>
        <li class="breadcrumb-item"><a href="index.html?category=${encodeURIComponent(product.category)}">${product.category}</a></li>
        <li class="breadcrumb-item active" aria-current="page">${product.name}</li>
      </ol>
    </nav>

    <div class="row g-4 g-lg-5">
      <div class="col-12 col-md-6">
        <div class="product-image-box">
          ${discount ? `<span class="badge bg-danger position-absolute top-0 start-0 m-3 fs-6">-${discount}%</span>` : ""}
          <img src="${product.image}" class="img-fluid" alt="${product.alt}" width="600" height="600">
        </div>
      </div>

      <div class="col-12 col-md-6">
        <p class="text-muted small mb-1">Brand: ${product.brand}</p>
        <h1 class="product-title">${product.name}</h1>
        <p class="mb-2">
          <span class="price price-lg">${formatPrice(product.price)}</span>
          ${discount ? `<del class="old-price">${formatPrice(product.oldPrice)}</del>
                        <span class="badge text-bg-danger align-middle">Save ${discount}%</span>` : ""}
        </p>
        ${stock}

        <h2 class="h6 mt-4">Description</h2>
        <p>${product.description}</p>
        <ul class="feature-list">
          ${product.features.map((feature) => `<li>${feature}</li>`).join("")}
        </ul>

        <form id="add-form" class="row g-2 align-items-end mt-3" novalidate>
          <div class="col-4 col-sm-3">
            <label for="quantity" class="form-label small fw-semibold">Quantity</label>
            <input type="number" class="form-control" id="quantity" name="quantity" min="1" max="${MAX_QUANTITY}" value="1" ${product.inStock ? "" : "disabled"}>
          </div>
          <div class="col-8 col-sm-9">
            ${product.inStock
              ? `<button type="submit" class="btn btn-brand btn-lg w-100"><i class="bi bi-cart-plus" aria-hidden="true"></i> Add to Cart</button>`
              : `<button type="button" class="btn btn-secondary btn-lg w-100" disabled>Out of stock</button>`}
          </div>
        </form>
        <p id="add-message" class="small mt-2 mb-0" role="status"></p>

        <ul class="list-unstyled delivery-info small mt-4 mb-0">
          <li><i class="bi bi-truck" aria-hidden="true"></i> Delivery in 2 to 4 working days across Pakistan</li>
          <li><i class="bi bi-arrow-repeat" aria-hidden="true"></i> 7-day easy returns</li>
          ${product.warranty ? `<li><i class="bi bi-shield-check" aria-hidden="true"></i> ${product.warranty}</li>` : ""}
        </ul>
      </div>
    </div>

    <section class="mt-5">
      <h2 class="section-title">Specifications</h2>
      <div class="table-responsive">
        <table class="table table-striped spec-table">
          <tbody>
            ${product.specs.map((spec) => `<tr><th scope="row">${spec.label}</th><td>${spec.value}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>

    <section class="mt-5" ${related.length ? "" : "hidden"}>
      <h2 class="section-title">More in ${product.category}</h2>
      <div class="row g-3 g-md-4" id="related-grid">
        ${related.map(productCardHTML).join("")}
      </div>
    </section>`;
}

initProductPage();
