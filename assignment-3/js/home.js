// ================= js/home.js (index.html only) =================
// Fetches products.json, then builds the product grid. Also handles the search box
// (index.html?q=watch) and the category links (index.html?category=Fashion).

const grid = document.getElementById("product-grid");
const statusText = document.getElementById("products-status");
const heading = document.getElementById("products-heading");

const params = new URLSearchParams(window.location.search);
const searchText = (params.get("q") || "").trim();
const category = params.get("category") || "";

async function initHomePage() {
  let products;
  try {
    products = await loadProducts();
  } catch (error) {
    console.error(error);
    statusText.textContent = "";
    grid.innerHTML = `<div class="col-12">${loadErrorHTML()}</div>`;
    return;
  }

  console.log(`Loaded ${products.length} products from products.json`);

  // filter: keep only the products that match the category and the search text
  let shown = products;
  if (category === "Deals") {
    shown = shown.filter((p) => p.oldPrice); // only products on sale
  } else if (category) {
    shown = shown.filter((p) => p.category === category);
  }
  if (searchText) {
    shown = shown.filter((p) => p.name.toLowerCase().includes(searchText.toLowerCase()));
  }

  // map: one card of HTML per product, then join them into one string
  grid.innerHTML = shown.map(productCardHTML).join("");
  statusText.textContent =
    shown.length === 0 ? "No products found. Try another search." : `${shown.length} products`;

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
