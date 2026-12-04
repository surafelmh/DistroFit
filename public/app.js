//Deletion confirmation
function initDeleteConfirms() {
  document.querySelectorAll("form[data-confirm]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      if (!confirm(form.dataset.confirm)) event.preventDefault();
    });
  });
}

//Highlight the current page in the nav bar
function initNavHighlight() {
  document.querySelectorAll("nav .links a").forEach((link) => {
    const href = link.getAttribute("href");
    const isCurrent =
      href === location.pathname ||
      (href !== "/home" && location.pathname.startsWith(href));

    if (isCurrent) link.classList.add("active");
  });
}

//Register validation
function initRegisterValidation() {
  const form = document.querySelector("form[data-validate]");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    form.querySelectorAll(".field-error").forEach((el) => el.remove());

    const showError = (input, message) => {
      const error = document.createElement("div");
      error.className = "field-error";
      error.textContent = message;
      input.parentNode.appendChild(error);
      event.preventDefault();
    };

    const username = form.querySelector("[name=userName]");
    const password = form.querySelector("[name=password]");

    if (!/^[A-Za-z0-9_]{3,20}$/.test(username.value)) {
      showError(username, "3-20 letters, numbers or underscores.");
    }
    if (password.value.length < 6) {
      showError(password, "Password must be at least 6 characters.");
    }
  });
}

//Character counter on post text boxes
function initCharacterCounters() {
  document.querySelectorAll("textarea[name=body]").forEach((textarea) => {
    const counter = document.createElement("div");
    counter.className = "muted";

    const update = () => {
      counter.textContent = textarea.value.length + " characters";
    };

    textarea.addEventListener("input", update);
    update();
    textarea.parentNode.appendChild(counter);
  });
}

//User's website theming
function applyTheme(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;

  const isLight = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
  const mix = (target, amount) =>
    "#" +
    [r, g, b]
      .map((v) =>
        Math.round(v + (target - v) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");

  const style = document.documentElement.style;
  style.setProperty("--accent", hex);
  style.setProperty("--accent-2", isLight ? mix(255, 0.3) : mix(0, 0.4));
  style.setProperty("--on-accent", isLight ? "#1b1f2a" : "#ffffff");
}

//Theme viewer prior to setting
function initThemeStudio() {
  const colorInput = document.getElementById("themeColor");
  if (!colorInput) return;

  const swatches = document.querySelectorAll(".theme-studio .sw");

  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      colorInput.value = swatch.dataset.color;
      applyTheme(swatch.dataset.color);
      swatches.forEach((s) => s.classList.toggle("current", s === swatch));
    });
  });

  colorInput.addEventListener("input", () => {
    applyTheme(colorInput.value);
    swatches.forEach((s) => s.classList.remove("current"));
  });
}

//Quiz progress bar
function initQuizProgress() {
  const quiz = document.querySelector("form.quiz");
  if (!quiz) return;

  const requiredSteps = ["level", "ram", "storage"];
  const bar = document.getElementById("quizBar");
  const text = document.getElementById("quizText");

  const update = () => {
    const done = requiredSteps.filter((name) =>
      quiz.querySelector(`input[name=${name}]:checked`),
    ).length;

    bar.style.width = (done / requiredSteps.length) * 100 + "%";
    text.textContent = `${done} of ${requiredSteps.length} required steps done`;
  };

  quiz.addEventListener("change", update);
  update();
}

//Live count of selected distros on the compare page
function initCompareCount() {
  const count = document.getElementById("pickCount");
  if (!count) return;

  document.addEventListener("change", () => {
    count.textContent = document.querySelectorAll(
      "input[name=ids]:checked",
    ).length;
  });
}

//Jump to the quiz results after submitting
function scrollToResults() {
  const results = document.getElementById("results");
  if (!results) return;

  setTimeout(() => {
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 150);
}

document.addEventListener("DOMContentLoaded", () => {
  initDeleteConfirms();
  initNavHighlight();
  initRegisterValidation();
  initCharacterCounters();
  initThemeStudio();
  initQuizProgress();
  initCompareCount();
  scrollToResults();
});