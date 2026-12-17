// ================= server/middleware/logger.js =================
// Custom middleware 1: a request logger.
// It prints one line per API request in the terminal, for example:
//   GET /api/products 200 - 12 ms
//   POST /api/orders 401 - 2 ms

function logger(req, res, next) {
  const start = Date.now();

  // "finish" fires after the response has been sent, so the status code is known by then
  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${ms} ms`);
  });

  next(); // pass the request on to the next middleware or route
}

module.exports = logger;
