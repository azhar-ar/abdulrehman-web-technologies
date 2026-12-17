// ================= js/checkout.js (cart.html only) =================
// Checks the checkout form with regular expressions. A wrong format shows a clear message
// under the field, and the order is NOT placed until every field is valid.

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

// There is no server yet, so "placing" the order means showing a confirmation and emptying the cart
function placeOrder() {
  const orderNumber = "CL-" + String(Date.now()).slice(-6);
  const total = formatPrice(getOrderTotal());
  const name = document.getElementById("name").value.trim();
  const count = getCartCount();

  // textContent (not innerHTML) because the name is typed by the user
  orderMessage.textContent =
    `Thank you, ${name}! Order ${orderNumber} for ${count} item${count === 1 ? "" : "s"} (${total}) ` +
    `has been placed. You will pay cash on delivery.`;
  orderMessage.hidden = false;

  clearCart();
  renderCart();
  checkoutForm.reset();
  fields.forEach((input) => input.classList.remove("is-valid", "is-invalid"));
  orderMessage.scrollIntoView({ behavior: "smooth", block: "center" });
}
