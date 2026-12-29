// ================= js/checkout.js (cart.html only) =================
// Checks the checkout form with regular expressions. A wrong format shows a clear message
// under the field, and the order is NOT placed until every field is valid.
// Then the order is sent to the server: POST /api/orders, which only works for a logged-in user.

const checkoutForm = document.getElementById("checkout-form");
const orderMessage = document.getElementById("order-message");

const rules = {
  name: {
    label: "your full name",
    // starts with a letter; then letters, spaces, dots, apostrophes or hyphens; 3 to 50 characters
    pattern: /^[A-Za-z][A-Za-z .'-]{2,49}$/,
    message: "Use letters and spaces only, at least 3 characters (e.g. Ali Raza).",
  },
  email: {
    label: "your email",
    // name@domain.ext: letters, digits . _ + - before @, a domain, then a dot and 2+ letters
    pattern: /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
    message: "Enter a valid email address, like ali@example.com.",
  },
  phone: {
    label: "your mobile number",
    // Pakistani mobile: 03XX-XXXXXXX (dash optional) or +923XXXXXXXXX
    pattern: /^(\+92|0)3\d{2}-?\d{7}$/,
    message: "Enter a Pakistani mobile number: 03XX-XXXXXXX or +923XXXXXXXXX.",
  },
  address: {
    label: "your delivery address",
    // 10 to 200 characters (newlines allowed) with at least one letter
    pattern: /^(?=[\s\S]*[A-Za-z])[\s\S]{10,200}$/,
    message: "Enter your full address: house number, street, area and city (at least 10 characters).",
  },
};

// Checks one field, shows or clears its error, and returns true if it is valid
function validateField(input) {
  const rule = rules[input.name];
  const value = input.value.trim();
  const isValid = rule.pattern.test(value);

  input.classList.toggle("is-invalid", !isValid);
  input.classList.toggle("is-valid", isValid);
  document.getElementById(`${input.name}-error`).textContent =
    value === "" ? `Please enter ${rule.label}.` : rule.message;
  return isValid;
}

const fields = Array.from(checkoutForm.querySelectorAll("input, textarea"));

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stops the browser sending the form; JavaScript decides what happens

  // map runs validateField on EVERY field, so all the errors show at once
  const results = fields.map(validateField);
  if (results.includes(false)) {
    checkoutForm.querySelector(".is-invalid").focus(); // take the user to the first problem
    return; // blocked: the order is not placed
  }
  if (cart.length === 0) return;

  placeOrder();
});

// Live feedback: once a field shows a result, re-check it on every key press;
// a field the user has filled in is also checked when they leave it.
fields.forEach((input) => {
  input.addEventListener("input", () => {
    if (input.classList.contains("is-invalid") || input.classList.contains("is-valid")) validateField(input);
  });
  input.addEventListener("blur", () => {
    if (input.value.trim() !== "") validateField(input);
  });
});

// Sends the order to the server. POST /api/orders is protected: the token from login goes in the
// Authorization header, and the server ties the order to that user.
async function placeOrder() {
  if (!isLoggedIn()) {
    showOrderMessage("info",
      `Please <a href="login.html?next=cart.html">log in</a> or <a href="register.html?next=cart.html">create an account</a>
       to place your order. Your cart will still be here.`);
    return;
  }

  const submitButton = checkoutForm.querySelector("button[type=submit]");
  submitButton.disabled = true;
  submitButton.textContent = "Placing order…";

  // Only ids and quantities are sent. The server looks up the prices and works out the total itself.
  const body = {
    items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
    shipping: {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      address: document.getElementById("address").value.trim(),
    },
  };

  try {
    const order = await apiRequest("/api/orders", { method: "POST", body, auth: true }); // 201 Created
    const count = order.items.reduce((sum, item) => sum + item.quantity, 0);

    showOrderMessage("success",
      `Thank you, ${escapeHTML(order.shipping.name)}! Order <strong>${orderNumber(order)}</strong> for ${count}
       item${count === 1 ? "" : "s"} (${formatPrice(order.total)}) has been placed. You will pay cash on delivery.
       <a href="orders.html">See my orders</a>`);

    clearCart();
    renderCart();
    checkoutForm.reset();
    fields.forEach((input) => input.classList.remove("is-valid", "is-invalid"));
  } catch (error) {
    if (error.status === 401) {
      // the token expired (after 1 hour) or is not valid any more: log out and ask to log in again
      logout();
      renderAccountLinks();
      showOrderMessage("warning",
        `Your login has expired. Please <a href="login.html?next=cart.html">log in again</a> to place your order.`);
    } else {
      // 400 from the server, e.g. a product went out of stock, or the server is not running
      showOrderMessage("danger", escapeHTML(error.message));
    }
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Place Order";
  }
}

// type = a Bootstrap alert colour: success, info, warning or danger
function showOrderMessage(type, html) {
  orderMessage.className = `alert alert-${type}`;
  orderMessage.innerHTML = html;
  orderMessage.hidden = false;
  orderMessage.scrollIntoView({ behavior: "smooth", block: "center" });
}

// Logged in: fill in the name and email from the account (the user can still change them)
const loggedInUser = getUser();
if (isLoggedIn()) {
  document.getElementById("name").value = loggedInUser.name;
  document.getElementById("email").value = loggedInUser.email;
}
