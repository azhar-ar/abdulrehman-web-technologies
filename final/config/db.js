// Connects Mongoose to the database in MONGO_URI (from .env).
// Used by app.js and by seed.js.
const mongoose = require("mongoose");

async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }

  try {
    // serverSelectionTimeoutMS: give up after 5 s instead of waiting 30 s when MongoDB is not running
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error(`Could not connect to MongoDB at ${process.env.MONGO_URI}. Is MongoDB running?`);
    console.error(error.message);
    process.exit(1); // stop: the shop cannot work without its database
  }
}

module.exports = connectDB;
