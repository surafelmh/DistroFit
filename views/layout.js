const { THEMES } = require("../lib/constants");
const { esc } = require("../lib/format");
const { themeVars } = require("../lib/theme");

const NAV_LINKS = [
  ["/home", "Home"],
  ["/match", "Find My Distro"],
  ["/compare", "Compare"],
  ["/distros", "Catalog"],
  ["/board", "Discussions"],
  ["/profile", "Profile"],
];

function themeSwatches(currentAccent) {
  return THEMES.map(([name, color]) => {
    const current =
      color.toLowerCase() === currentAccent.toLowerCase() ? "current" : "";
    return `<button class="sw ${current}" name="accent" value="${color}" style="--c:${color}" title="${name}" aria-label="${name}"></button>`;
  }).join("");
}

function layout(req, title, body) {
  const theme = themeVars(req.session.accent);
  const name = req.session.fname || req.session.username || "";
  const navLinks = NAV_LINKS.map(
    ([href, text]) => `<a href="${href}">${text}</a>`,
  ).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="/style.css">
  <style>:root{--accent:${theme.accent};--accent-2:${theme.accent2};--on-accent:${theme.on}}</style>
  <script src="/app.js" defer></script>
</head>
<body>
<nav>
  <a class="brand" href="/home">🐧 Distro<span>Fit</span></a>
  <div class="links">${navLinks}</div>
  <details class="theme-menu">
    <summary>🎨 Theme</summary>
    <div class="theme-pop">
      <b>Pick your color</b>
      <form method="POST" action="/theme">
        <div class="swatches">${themeSwatches(theme.accent)}</div>
      </form>
      <form method="POST" action="/theme" class="row">
        <input type="color" name="accent" value="${theme.accent}">
        <button class="btn">Apply</button>
      </form>
    </div>
  </details>
  <a class="who" href="/profile">
    <span class="avatar sm">${esc(name[0] || "?")}</span>
    <span>Signed in as <b>${esc(name)}</b></span>
  </a>
  <a class="logout" href="/logout">Logout</a>
</nav>
<main>${body}</main>
</body>
</html>`;
}

const messagePage = (req, title, text) =>
  layout(req, title, `<div class="empty">${text}</div>`);

module.exports = { layout, messagePage };