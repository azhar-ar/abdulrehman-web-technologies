// ================= js/orders-page.js (orders.html only) =================
// Shows the logged-in user's orders: GET /api/orders, a protected route.
// The server only returns orders whose user is the one in the token.

const ordersBox = document.getElementById("orders-list");

const statusColours = { Pending: "warning", Shipped: "info", Delivered: "success", Cancelled: "secondary" };

function loginPromptHTML(text) {
  return `<div class="alert alert-info">${text}
            <a href="login.html?next=orders.html">Log in</a> to see your orders.</div>`;
}

async function initOrdersPage() {
  if (!isLoggedIn()) {
    ordersBox.innerHTML = loginPromptHTML("You are not logged in.");
    return;
  }

  let orders;
  try {
    orders = await apiRequest("/api/orders", { auth: true });
  } catch (error) {
    if (error.status === 401) {
      logout(); // expired token
      renderAccountLinks();
      ordersBox.innerHTML = loginPromptHTML("Your login has expired.");
    } else {
      ordersBox.innerHTML = `<div class="alert alert-danger">${escapeHTML(error.message)}</div>`;
    }
    return;
  }

  if (orders.length === 0) {
    ordersBox.innerHTML = `
      <div class="empty-cart text-center">
        <i class="bi bi-receipt" aria-hidden="true"></i>
        <p class="fw-semibold mb-1">No orders yet</p>
        <p class="text-muted small">When you place an order, it will appear here.</p>
        <a class="btn btn-brand" href="index.html">Start shopping</a>
      </div>`;
    return;
  }

  ordersBox.innerHTML = orders.map(orderCardHTML).join("");
}

function orderCardHTML(order) {
  const date = new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const items = order.items
    .map((item) => `<li>${item.quantity} &times; ${escapeHTML(item.name)} <span class="float-end">${formatPrice(item.price * item.quantity)}</span></li>`)
    .join("");

  return `
    <article class="order-card">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h2 class="h6 mb-0">Order ${orderNumber(order)}</h2>
        <span class="small text-muted">${date}</span>
        <span class="badge text-bg-${statusColours[order.status] || "secondary"}">${order.status}</span>
      </div>
      <ul class="list-unstyled small mb-2">${items}</ul>
      <div class="summary-row small"><span>Delivery</span><span>${order.deliveryFee ? formatPrice(order.deliveryFee) : "Free"}</span></div>
      <div class="summary-row summary-total"><span>Total</span><span>${formatPrice(order.total)}</span></div>
      <p class="small text-muted mb-0"><i class="bi bi-geo-alt" aria-hidden="true"></i>
        ${escapeHTML(order.shipping.name)}, ${escapeHTML(order.shipping.address)}</p>
    </article>`;
}

initOrdersPage();
