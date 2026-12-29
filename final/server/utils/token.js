// ================= server/utils/token.js =================
// Creates and checks the login token (a JWT: JSON Web Token).
// A JWT has 3 parts: header.payload.signature. The payload holds the user's id and name.
// The signature is made with JWT_SECRET, so nobody can change the payload without the server noticing.

const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "closmo-dev-secret-change-me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h"; // the user must log in again after 1 hour

if (!process.env.JWT_SECRET) {
  console.warn("JWT_SECRET is not set in server/.env, so a development secret is used.");
}

function createToken(user) {
  return jwt.sign({ id: user._id.toString(), name: user.name }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Returns the payload if the token is genuine and not expired; throws an error otherwise
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { createToken, verifyToken };
