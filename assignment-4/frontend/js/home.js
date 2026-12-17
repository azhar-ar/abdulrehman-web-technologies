// ================= js/home.js (index.html only) =================
// Gets the products from the API, then builds the product grid. The search box
// (index.html?q=watch) and the category links (index.html?category=Fashion) are now
// filters on the server: the page asks GET /api/products?q=watch and gets only the matches.

const grid = document.getElementById("product-grid");
const statusText = document.getElementById("products-status");
const heading = document.getElementById("products-heading");

const params = new URLSearchParams(window.location.search);
const searchText = (params.get("q") || "").trim();
const category = params.get("category") || "";

async function initHomePage() {
  // Build the query string for the API, e.g. "?category=Fashion" or "?deals=true&q=watch"
  const query = new URLSearchParams();
  if (category === "Deals") query.set("deals", "true"); // only products on sale
  else if (category) query.set("category", category);
  if (searchText) query.set("q", searchText);

  const queryString = query.toString() ? `?${query}` : "";

  let products;
  try {
    products = await loadProducts(queryString);
  } catch (error) {
    console.error(error);
    statusText.textContent = "";
    grid.innerHTML = `<div class="col-12">${loadErrorHTML(error)}</div>`;
    return;
  }

  console.log(`Loaded ${products.length} products from GET /api/products${queryString}`);

  // map: one card of HTML per product, then join them into one string
  grid.innerHTML = products.map(productCardHTML).join("");
  statusText.textContent =
    products.length === 0
      ? "No products found. Try another search."
      : `${products.length} product${products.length === 1 ? "" : "s"}`;

  handleAddToCartClicks(grid, products);
}

// Search or category results: show them at the top instead of the banner and tiles
function showFilterState() {
  const filtered = Boolean(searchText || category);
  document.getElementById("home-intro").hidden = filtered;
  document.getElementById("show-all").hidden = !filtered;
  document.getElementById("search-input").value = searchText; // keep the typed text in the box

  if (searchText) {
    heading.textContent = `Results for "${searchText}"`; // textContent, so typed HTML is shown as text
  } else if (category) {
    heading.textContent = category;
  }

  // Highlight the navbar link of the category being shown
  document.querySelectorAll(".category-nav .nav-link[data-category]").forEach((link) => {
    const isCurrent = !searchText && link.dataset.category === category;
    link.classList.toggle("active", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

showFilterState();
initHomePage();
