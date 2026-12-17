// ================= js/api.js (loaded FIRST on every page) =================
// Everything that talks to the backend: where the API is, one fetch() helper,
// and the login state (the token from the server, kept in localStorage).

// When the page comes from the Express server itself (http://localhost:5000), "/api/..." is on
// the same server. When it is opened with VS Code Live Server (port 5500), the requests must go
// to the server on port 5000 instead.
const API_BASE = window.location.port === "5000" ? "" : "http://localhost:5000";

const TOKEN_KEY = "closmo-token";
const USER_KEY = "closmo-user";

// Sends one request to the API and returns the JSON the server answered with.
//   apiRequest("/api/products")
//   apiRequest("/api/orders", { method: "POST", body: {...}, auth: true })
// If the server answers with an error status (400, 401, 404, 409, 500), it throws an Error
// holding the server's message and the status, so the page can show it.
async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json"; // tells express.json() to read the body
  if (auth) headers["Authorization"] = `Bearer ${getToken()}`; // the token from login, for protected routes

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined, // objects must be turned into JSON text
    });
  } catch (error) {
    // fetch() itself only fails when the server can't be reached at all
    throw new Error("Can't reach the server. Start it with \"npm start\" in the server folder, then reload.");
  }

  // Every API answer is JSON; .catch covers an empty or non-JSON answer
  const data = await response.json().catch(() => ({}));

  // response.ok is true for status 200-299
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (HTTP ${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

// ---------- Login state ----------
// After login or register the server sends { token, user }. Both are saved in localStorage,
// so the user stays logged in on every page until they log out or the token expires (1 hour).

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch (error) {
    return null;
  }
}

function isLoggedIn() {
  return Boolean(getToken() && getUser());
}

function saveLogin({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// ---------- Small helpers used on several pages ----------

// Text typed by users (names, addresses) is escaped before it goes into innerHTML,
// so typed HTML is shown as text and can't run as code
function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}

// A short, readable order number from MongoDB's long _id: "...a3f09c11" -> "CL-F09C11"
function orderNumber(order) {
  return "CL-" + order._id.slice(-6).toUpperCase();
}

// ---------- Header: Login, or the user's name + Logout ----------
function renderAccountLinks() {
  const box = document.getElementById("account-links");
  if (!box) return;

  if (!isLoggedIn()) {
    box.innerHTML = `
      <a class="account-link" href="login.html">
        <i class="bi bi-person-circle" aria-hidden="true"></i><span class="d-none d-sm-inline"> Login</span>
      </a>`;
    return;
  }

  const firstName = getUser().name.split(" ")[0];
  box.innerHTML = `
    <a class="account-link" href="orders.html" title="My orders">
      <i class="bi bi-person-check-fill" aria-hidden="true"></i><span class="d-none d-sm-inline"> ${escapeHTML(firstName)}</span>
    </a>
    <button type="button" class="account-link btn-logout" id="logout-button">Logout</button>`;

  document.getElementById("logout-button").addEventListener("click", () => {
    logout();
    window.location.href = "index.html";
  });
}

renderAccountLinks();
