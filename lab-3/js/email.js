// Drill 3: real-time email check with a regular expression
//
//   ^[\w.+-]+                  one or more letters, digits, _ . + or - before the @
//   @                          exactly one @
//   [A-Za-z0-9-]+              the domain name, e.g. gmail
//   (\.[A-Za-z0-9-]+)*         optional extra parts, e.g. .edu in cuilahore.edu.pk
//   \.[A-Za-z]{2,}$            a dot and an ending of 2+ letters, e.g. .com or .pk
const EMAIL_PATTERN = /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

const emailInput = document.getElementById("email");
const feedback = document.getElementById("feedback");

function checkEmail() {
  const value = emailInput.value.trim();

  emailInput.classList.remove("valid", "invalid");
  feedback.classList.remove("valid", "invalid");

  if (value === "") {
    feedback.textContent = ""; // nothing typed yet: no message
    return;
  }

  if (EMAIL_PATTERN.test(value)) {
    emailInput.classList.add("valid");
    feedback.classList.add("valid");
    feedback.textContent = "✓ Looks good: this is a valid email address.";
  } else {
    emailInput.classList.add("invalid");
    feedback.classList.add("invalid");
    feedback.textContent = "✗ Not a valid email yet. Use the form name@example.com.";
  }
}

// "input" fires on every key press, paste or delete
emailInput.addEventListener("input", checkEmail);
