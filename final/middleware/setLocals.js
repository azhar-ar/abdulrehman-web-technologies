// Runs before every route. Anything put in res.locals is available in every EJS view,
// so the header partial can show the cart badge and the flash messages on every page.
function setLocals(req, res, next) {
  const cart = req.session.cart || [];

  // total quantity, e.g. 2 mugs + 1 lamp = 3
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // req.flash(type) returns the messages AND deletes them from the session,
  // so each message is shown once, on the next page only
  res.locals.flash = {
    success: req.flash("success"),
    error: req.flash("error"),
  };

  next();
}

module.exports = setLocals;
