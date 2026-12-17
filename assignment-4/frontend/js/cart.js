// ================= js/cart.js (loaded on every page) =================
// The cart is an array in memory: one object per product, e.g.
//   { id: "6765a1f0c2d4e8b1a3f09c11", name: "Classic Smartwatch", price: 7999, image: "images/smartwatch.svg", quantity: 2 }
// The id is the product's MongoDB _id (text). At checkout only the ids and quantities are sent
// to the server, which looks up the real prices itself.
// Opening another page starts the JavaScript from scratch, which would empty that array.
// So after every change the array is also saved to localStorage (as JSON text), and each
// page reads it back when it opens. That is how cart.html sees what index.html added.

const CART_KEY = "closmo-cart-v2"; // new key: Assignment 3 carts used number ids
const MAX_QUANTITY = 10; // same limit as the quantity box on the product page

let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return []; // nothing saved yet, or storage is blocked: start with an empty cart
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    // Storage blocked (e.g. some private windows): the cart still works on this page.
  }
  updateCartCount(true);
}

// Adds a product, or raises its quantity if it is already in the cart
function addToCart(product, quantity = 1) {
  const existing = cart.find((item) => item.id === product._id);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, MAX_QUANTITY);
  } else {
    cart.push({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: Math.min(quantity, MAX_QUANTITY),
    });
  }
  saveCart();
}

// Sets an item's quantity, kept between 1 and MAX_QUANTITY
function setQuantity(id, quantity) {
  const item = cart.find((item) => item.id === id);
  if (!item) return;
  item.quantity = Math.max(1, Math.min(quantity, MAX_QUANTITY));
  saveCart();
}

// filter keeps every item except the one being removed
function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
}

function clearCart() {
  cart = [];
  saveCart();
}

// reduce adds up the quantities: 2 kurtas + 1 mug = 3 items
function getCartCount() {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

// reduce adds up price x quantity for every item
function getSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// 7999 -> "Rs. 7,999"
function formatPrice(amount) {
  return "Rs. " + amount.toLocaleString("en-US");
}

// Writes the item count into the header badge. animate = a short "bump" so the change is noticed.
function updateCartCount(animate = false) {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const count = getCartCount();
  badge.textContent = count;
  badge.closest(".cart-link").setAttribute("aria-label", `Cart, ${count} item${count === 1 ? "" : "s"}`);
  if (animate) {
    badge.classList.remove("bump");
    void badge.offsetWidth; // forces a reflow so the animation can restart
    badge.classList.add("bump");
  }
}

// The scripts use defer, so the HTML is already there when this runs
updateCartCount();
