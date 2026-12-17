// Drill 2: live search
// A hardcoded array of 10 product names. On every key press ("input" event) the list is
// filtered and drawn again, so the page never reloads.

const products = [
  "Classic Smartwatch",
  "Wireless Earbuds",
  "Over-Ear Headphones",
  "Power Bank 20000 mAh",
  "Running Shoes",
  "Everyday Backpack",
  "Polarized Sunglasses",
  "Leather Wallet",
  "Ceramic Mug 350 ml",
  "Steel Water Bottle 1 L",
];

const searchInput = document.getElementById("search");
const list = document.getElementById("product-list");
const count = document.getElementById("result-count");

// Builds one <li>, wrapping the matching part of the name in <mark>.
// textContent is used for every piece, so whatever the user types is shown as plain text.
function createItem(name, text) {
  const li = document.createElement("li");
  const start = name.toLowerCase().indexOf(text.toLowerCase());

  if (text === "" || start === -1) {
    li.textContent = name;
    return li;
  }
  const mark = document.createElement("mark");
  mark.textContent = name.slice(start, start + text.length);
  li.append(name.slice(0, start), mark, name.slice(start + text.length));
  return li;
}

function render() {
  const text = searchInput.value.trim();

  // filter keeps the names that contain the typed text (case doesn't matter)
  const matches = products.filter((name) => name.toLowerCase().includes(text.toLowerCase()));

  list.innerHTML = ""; // remove the old list items
  matches.forEach((name) => list.append(createItem(name, text)));

  if (matches.length === 0) {
    count.textContent = `No products match "${text}".`;
    count.classList.add("empty");
  } else {
    count.textContent = `Showing ${matches.length} of ${products.length} products`;
    count.classList.remove("empty");
  }
}

searchInput.addEventListener("input", render);
render(); // show all 10 when the page opens
