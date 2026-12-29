// ================= server/middleware/requireAuth.js =================
// Custom middleware 2: the auth check (token-based authentication).
// Put it in front of a route to allow only logged-in users:
//   router.post("/", requireAuth, async (req, res) => { ... })
// The browser must send the token from login in this header:
//   Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

const { verifyToken } = require("../utils/token");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" "); // "Bearer <token>" -> ["Bearer", "<token>"]

  // 401 Unauthorized = we don't know who you are
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please log in first." });
  }

  try {
    const payload = verifyToken(token); // checks the signature and the expiry time
    req.user = { id: payload.id, name: payload.name }; // the routes after this can use req.user
    next();
  } catch (error) {
    // a changed (forged) token, or one older than JWT_EXPIRES_IN
    return res.status(401).json({ message: "Your login has expired. Please log in again." });
  }
}

module.exports = requireAuth;
