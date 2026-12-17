// Drill 1: quantity stepper
// The quantity lives in one variable. Each click changes it, then show() writes it to the page.

const MIN_QUANTITY = 1;
let quantity = MIN_QUANTITY;

const output = document.getElementById("quantity");
const decreaseButton = document.getElementById("decrease");
const increaseButton = document.getElementById("increase");

function show() {
  output.textContent = quantity;
  // At 1 the minus button is disabled, so the quantity can never go below 1
  decreaseButton.disabled = quantity <= MIN_QUANTITY;
}

increaseButton.addEventListener("click", () => {
  quantity++;
  show();
});

decreaseButton.addEventListener("click", () => {
  // Math.max is a second safety net: even if the click got through, 1 is the lowest value
  quantity = Math.max(MIN_QUANTITY, quantity - 1);
  show();
});

show();
