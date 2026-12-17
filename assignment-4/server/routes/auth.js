// ================= server/routes/auth.js =================
// Mounted at /api/auth in server.js: create an account, log in, and "who am I".

const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");
const { createToken } = require("../utils/token");

const router = express.Router();

// The same regular expressions as the checkout form
const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]{2,49}$/;
const EMAIL_PATTERN = /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

// What we send back about a user: never the password hash
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

// POST /api/auth/register   body: { name, email, password }
router.post("/register", async (req, res) => {
  const { name = "", email = "", password = "" } = req.body || {};
  // String(...) also blocks tricks like sending an object { "$ne": null } instead of text
  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanPassword = String(password);

  // 400 Bad Request: the input is wrong
  if (!NAME_PATTERN.test(cleanName)) {
    return res.status(400).json({ message: "Please enter your name: letters and spaces, at least 3 characters." });
  }
  if (!EMAIL_PATTERN.test(cleanEmail)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  if (cleanPassword.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({ message: `Your password must be at least ${MIN_PASSWORD_LENGTH} characters long.` });
  }

  // 409 Conflict: this email already has an account
  if (await User.findOne({ email: cleanEmail })) {
    return res.status(409).json({ message: "An account with this email already exists. Please log in." });
  }

  // Hash the password: bcrypt adds a random salt and scrambles it 2^10 times.
  // The hash cannot be turned back into the password.
  const hashedPassword = await bcrypt.hash(cleanPassword, 10);
  const user = await User.create({ name: cleanName, email: cleanEmail, password: hashedPassword });

  // 201 Created: the new account is made, and the user is logged in straight away
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

// POST /api/auth/login   body: { email, password }
router.post("/login", async (req, res) => {
  const { email = "", password = "" } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Please enter your email and password." });
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() });

  // bcrypt.compare hashes the typed password with the salt stored in the hash and compares them.
  // The same message for "no such email" and "wrong password", so nobody can find out
  // which emails have an account. 401 Unauthorized = the login failed.
  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return res.status(401).json({ message: "Wrong email or password." });
  }

  res.status(200).json({ token: createToken(user), user: publicUser(user) });
});

// GET /api/auth/me   (logged in only)  -> the logged-in user's details
router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "This account no longer exists." });
  }
  res.status(200).json(publicUser(user));
});

module.exports = router;
