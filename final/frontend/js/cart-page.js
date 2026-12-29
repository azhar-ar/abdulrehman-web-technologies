// ================= js/cart-page.js (cart.html only) =================
// Builds the cart list and the order summary from the cart array (js/cart.js).
// Nothing here is hardcoded: after every change renderCart() rebuilds the page.

const itemsBox = document.getElementById("cart-items");
const summaryBox = document.getElementById("cart-summary");
const checkoutBox = document.getElementById("checkout");

const DELIVERY_FEE = 200;
const FREE_DELIVERY_OVER = 2000; // "Free delivery on orders over Rs. 2,000" (header top bar)

function getDeliveryFee(subtotal) {
  return subtotal > FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
}

function getOrderTotal() {
  const subtotal = getSubtotal();
  return subtotal + getDeliveryFee(subtotal);
}

function renderCart() {
  if (cart.length === 0) {
    itemsBox.innerHTML = `
      <div class="empty-cart text-center">
        <i class="bi bi-cart-x" aria-hidden="true"></i>
        <p class="fw-semibold mb-1">Your cart is empty</p>
        <p class="text-muted small">Add something you like and it will appear here.</p>
        <a class="btn btn-brand" href="index.html">Continue shopping</a>
      </div>`;
    summaryBox.hidden = true;
    checkoutBox.hidden = true;
    return;
  }

  // map: one row of HTML for each item in the cart
  itemsBox.innerHTML = cart.map(cartItemHTML).join("");
  summaryBox.innerHTML = summaryHTML();
  summaryBox.hidden = false;
  checkoutBox.hidden = false;
}

function cartItemHTML(item) {
  return `
    <article class="cart-item">
      <a href="product.html?id=${item.id}"><img src="${item.image}" alt="" width="88" height="88"></a>
      <div class="cart-item-info">
        <h3 class="product-name mb-1"><a href="product.html?id=${item.id}">${item.name}</a></h3>
        <p class="small text-muted mb-2">${formatPrice(item.price)} each</p>
        <div class="d-flex flex-wrap align-items-center gap-2">
          <div class="input-group input-group-sm qty-control">
            <button class="btn btn-outline-secondary" type="button" data-action="decrease" data-id="${item.id}"
                    aria-label="One less ${item.name}" ${item.quantity <= 1 ? "disabled" : ""}>&minus;</button>
            <input type="number" class="form-control qty-input" id="qty-${item.id}" name="qty-${item.id}" min="1" max="${MAX_QUANTITY}"
                   value="${item.quantity}" data-id="${item.id}" aria-label="Quantity of ${item.name}">
            <button class="btn btn-outline-secondary" type="button" data-action="increase" data-id="${item.id}"
                    aria-label="One more ${item.name}" ${item.quantity >= MAX_QUANTITY ? "disabled" : ""}>+</button>
          </div>
          <button class="btn btn-link btn-sm text-danger text-decoration-none" type="button" data-action="remove" data-id="${item.id}">
            <i class="bi bi-trash" aria-hidden="true"></i> Remove
          </button>
          <span class="line-total ms-auto">${formatPrice(item.price * item.quantity)}</span>
        </div>
      </div>
    </article>`;
}

function summaryHTML() {
  const count = getCartCount();
  const subtotal = getSubtotal();
  const delivery = getDeliveryFee(subtotal);
  const deliveryNote = delivery
    ? `<p class="small text-muted mb-0">Add ${formatPrice(FREE_DELIVERY_OVER - subtotal + 1)} more for free delivery.</p>`
    : `<p class="small text-success mb-0"><i class="bi bi-truck" aria-hidden="true"></i> You get free delivery.</p>`;

  return `
    <h2 class="section-title">Order Summary</h2>
    <div class="summary-row"><span>Items (${count})</span><span>${formatPrice(subtotal)}</span></div>
    <div class="summary-row"><span>Delivery</span><span>${delivery ? formatPrice(delivery) : "Free"}</span></div>
    <div class="summary-row summary-total"><span>Total</span><span id="order-total">${formatPrice(subtotal + delivery)}</span></div>
    ${deliveryNote}
    <a class="btn btn-brand w-100 mt-3" href="#checkout">Proceed to Checkout</a>`;
}

// Event delegation: one listener handles the -, + and Remove buttons of every row
itemsBox.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id; // the MongoDB id (text)
  const item = cart.find((item) => item.id === id);

  if (button.dataset.action === "increase") setQuantity(id, item.quantity + 1);
  if (button.dataset.action === "decrease") setQuantity(id, item.quantity - 1);
  if (button.dataset.action === "remove") removeFromCart(id);
  renderCart();
});

// Typing a quantity into the box: "change" fires when the box loses focus or Enter is pressed
itemsBox.addEventListener("change", (event) => {
  if (!event.target.matches(".qty-input")) return;
  const quantity = Math.floor(Number(event.target.value)) || 1; // empty or invalid -> 1
  setQuantity(event.target.dataset.id, quantity);
  renderCart();
});

renderCart();
