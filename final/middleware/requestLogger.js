// My own request logger (not morgan). Prints one line per request, e.g.
//   POST /cart/add/6770... 302 12 ms
// The status code is only known after the route has answered, so the line is
// printed in res.on("finish"), which runs once the response has been sent.
function requestLogger(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms} ms`);
  });

  next(); // pass the request on to the next middleware
}

module.exports = requestLogger;
