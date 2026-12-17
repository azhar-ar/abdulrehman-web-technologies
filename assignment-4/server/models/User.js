// ================= server/models/User.js =================
// One customer account. The password is NEVER stored as typed: the routes save a bcrypt hash.

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // unique: MongoDB refuses a second account with the same email
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true }, // the bcrypt hash, e.g. "$2b$10$..."
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
