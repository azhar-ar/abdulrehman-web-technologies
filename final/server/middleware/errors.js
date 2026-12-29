// ================= server/middleware/errors.js =================
// The last two middleware in server.js.

// Runs when no route and no static file matched the URL
function notFound(req, res) {
  if (req.originalUrl.startsWith("/api")) {
    return res.status(404).json({ message: `There is no API route for ${req.method} ${req.originalUrl}.` });
  }
  res.status(404).send("Page not found");
}

// The error handler: Express knows it is one because it has 4 parameters.
// In Express 5, an error thrown inside an async route comes here automatically.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // The request body was not valid JSON (express.json() could not read it)
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body is not valid JSON." });
  }
  // A Mongoose schema rule failed, e.g. a required field is missing
  if (err.name === "ValidationError") {
    const firstProblem = Object.values(err.errors)[0];
    return res.status(400).json({ message: firstProblem.message });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server. Please try again." });
}

module.exports = { notFound, errorHandler };
