// The last two middleware in app.js.

// 1. No route matched the URL: a styled 404 page.
function notFound(req, res) {
  res.status(404).render("404", {
    title: "Page not found | Closmo",
    heading: "Page not found",
    message: "The page you are looking for does not exist or has moved.",
  });
}

// 2. Error handler. Express knows it is one because it has FOUR parameters.
//    Any error thrown in a route ends up here (Express 5 also forwards errors from async routes).
function errorHandler(err, req, res, next) {
  console.error(err); // the details go to the server terminal only

  if (res.headersSent) return next(err);

  // in case the error happened before setLocals ran
  res.locals.cartCount = res.locals.cartCount || 0;
  res.locals.flash = res.locals.flash || { success: [], error: [] };

  // a generic page: no error message, no stack trace for the user
  res.status(500).render("500", { title: "Something went wrong | Closmo" }, (renderError, html) => {
    if (renderError) return res.status(500).send("Something went wrong. Please try again later.");
    res.send(html);
  });
}

module.exports = { notFound, errorHandler };
