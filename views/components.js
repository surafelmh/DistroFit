const { USES } = require("../lib/constants");
const { esc, label } = require("../lib/format");

//Colored letter tile derived from the name
function logo(name, size = "") {
  let hue = 0;
  for (const char of String(name)) {
    hue = (hue * 37 + char.charCodeAt(0)) % 360;
  }
  const initial = esc(String(name)[0] || "?");
  return `<span class="logo ${size}" style="--h:${hue}">${initial}</span>`;
}

const pips = (count) => {
  const dots = [1, 2, 3]
    .map((i) => `<i class="${i <= count ? "on" : ""}"></i>`)
    .join("");
  return `<span class="pips">${dots}</span>`;
};

const badges = (csv) =>
  (csv || "")
    .split(",")
    .filter(Boolean)
    .map((use) => {
      const icon = USES[use] ? USES[use].icon + " " : "";
      return `<span class="badge">${icon}${esc(label(use))}</span>`;
    })
    .join("");

//Selectable option tile (radio or checkbox)
function opt({
  type = "radio",
  name,
  value,
  checked,
  icon,
  title,
  sub,
  required,
  small,
}) {
  const iconHtml = icon ? `<span class="opt-ico">${icon}</span>` : "";
  const subHtml = sub ? `<small>${esc(sub)}</small>` : "";

  return `<label class="opt${small ? " small" : ""}">
<input type="${type}" name="${name}" value="${esc(value)}" ${checked ? "checked" : ""} ${required ? "required" : ""}>
<span class="opt-box">${iconHtml}<b>${esc(title)}</b>${subHtml}<span class="tick">✓</span></span>
</label>`;
}

const deleteForm = (action) => `
<form class="inline" method="POST" action="${action}" data-confirm="Delete this permanently?">
  <button class="danger">🗑 Delete</button>
</form>`;

function hero({ eyebrow, title, sub, actions = "", art = "🐧" }) {
  const eyebrowHtml = eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : "";
  const subHtml = sub ? `<p class="hero-sub">${sub}</p>` : "";
  const actionsHtml = actions
    ? `<div class="row hero-actions">${actions}</div>`
    : "";

  return `<section class="hero">
  <div class="hero-text">${eyebrowHtml}<h1>${title}</h1>${subHtml}${actionsHtml}</div>
  <div class="hero-art" aria-hidden="true">${art}</div>
</section>`;
}

const stat = (icon, number, text) => `
<div class="stat">
  <span class="stat-ico">${icon}</span>
  <div><b>${number}</b><small>${esc(text)}</small></div>
</div>`;

const tile = (href, icon, title, text) => `
<a class="tile" href="${href}">
  <span class="tile-ico">${icon}</span><b>${title}</b><small>${text}</small>
</a>`;

const empty = (text) => `<div class="empty">${text}</div>`;

module.exports = {
  logo,
  pips,
  badges,
  opt,
  deleteForm,
  hero,
  stat,
  tile,
  empty,
};