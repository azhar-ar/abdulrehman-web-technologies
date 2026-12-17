// ================= js/auth-page.js (login.html and register.html) =================
// One script for both forms. It checks the fields in the browser first (quick feedback),
// then sends them to the server:
//   login.html    -> POST /api/auth/login     { email, password }
//   register.html -> POST /api/auth/register  { name, email, password }
// Both answer with { token, user }, which js/api.js saves in localStorage (= logged in).

const form = document.getElementById("auth-form");
const isRegister = form.dataset.mode === "register";
const formMessage = document.getElementById("form-message");
const submitButton = form.querySelector("button[type=submit]");

// After logging in, go back to the page that sent the user here (e.g. login.html?next=cart.html).
// Only our own pages are allowed, so a link can't send the user to another website.
const requested = new URLSearchParams(window.location.search).get("next") || "";
const nextPage = /^[a-z-]+\.html$/.test(requested) ? requested : "index.html";

// Keep ?next= on the link to the other form ("Create an account" / "Log in")
const switchLink = document.getElementById("switch-link");
if (requested && switchLink) switchLink.href += `?next=${encodeURIComponent(nextPage)}`;

const rules = {
  name: {
    test: (value) => /^[A-Za-z][A-Za-z .'-]{2,49}$/.test(value),
    empty: "Please enter your name.",
    message: "Use letters and spaces only, at least 3 characters (e.g. Ali Raza).",
  },
  email: {
    test: (value) => /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(value),
    empty: "Please enter your email.",
    message: "Enter a valid email address, like ali@example.com.",
  },
  password: {
    // register: at least 8 characters (the server checks this too); login: just not empty
    test: (value) => (isRegister ? value.length >= 8 : value.length > 0),
    empty: "Please enter your password.",
    message: "Your password must be at least 8 characters long.",
  },
  confirm: {
    test: (value) => value === document.getElementById("password").value,
    empty: "Please type your password again.",
    message: "The two passwords do not match.",
  },
};

// Checks one field, shows or clears its error, and returns true if it is valid
function validateField(input) {
  const rule = rules[input.name];
  const value = input.name === "password" || input.name === "confirm" ? input.value : input.value.trim();
  const isValid = value !== "" && rule.test(value);

  input.classList.toggle("is-invalid", !isValid);
  document.getElementById(`${input.name}-error`).textContent = value === "" ? rule.empty : rule.message;
  return isValid;
}

const fields = Array.from(form.querySelectorAll("input"));

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // JavaScript sends the data with fetch instead of reloading the page
  formMessage.hidden = true;

  const results = fields.map(validateField); // check every field, so all errors show at once
  if (results.includes(false)) {
    form.querySelector(".is-invalid").focus();
    return;
  }

  const body = {
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value,
  };
  if (isRegister) body.name = document.getElementById("name").value.trim();

  submitButton.disabled = true;
  try {
    const data = await apiRequest(isRegister ? "/api/auth/register" : "/api/auth/login", { method: "POST", body });
    saveLogin(data); // { token, user } -> localStorage
    window.location.href = nextPage;
  } catch (error) {
    // e.g. 401 "Wrong email or password." or 409 "An account with this email already exists."
    formMessage.textContent = error.message;
    formMessage.hidden = false;
    submitButton.disabled = false;
  }
});

// Re-check a field on every key press once it has shown an error
fields.forEach((input) => {
  input.addEventListener("input", () => {
    if (input.classList.contains("is-invalid")) validateField(input);
  });
});

// Already logged in? Say so (they can still log in as someone else)
if (isLoggedIn()) {
  document.getElementById("already-in").innerHTML =
    `You are logged in as <strong>${escapeHTML(getUser().name)}</strong>. <a href="orders.html">See my orders</a>`;
  document.getElementById("already-in").hidden = false;
}
