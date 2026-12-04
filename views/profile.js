const { THEMES } = require("../lib/constants");
const { esc } = require("../lib/format");
const { themeVars } = require("../lib/theme");
const { logo, stat, empty } = require("./components");
const { postCards } = require("./cards");
const { layout } = require("./layout");

function themeStudio(accent) {
  const swatches = THEMES.map(([name, color]) => {
    const current =
      color.toLowerCase() === accent.toLowerCase() ? "current" : "";
    return `<button type="button" class="sw ${current}" data-color="${color}" style="--c:${color}" title="${name}" aria-label="${name}"></button>`;
  }).join("");

  return `<section class="card theme-studio" id="theme">
  <h2>🎨 Theme Studio</h2>
  <form method="POST" action="/theme">
    <div class="swatches big">${swatches}</div>
    <div class="row" style="margin-top:1rem">
      <div class="form-group">
        <label>Custom color</label>
        <input type="color" id="themeColor" name="accent" value="${accent}">
      </div>
      <div class="preview">
        <span class="btn">Button</span><span class="badge">Badge</span><span class="chip">Chip</span>
      </div>
      <button class="btn">💾 Save theme</button>
    </div>
  </form>
</section>`;
}

function favoriteRows(favorites) {
  if (!favorites.length) {
    return empty("No favorites yet. Open a distro and tap “Add to favorites”.");
  }

  return favorites
    .map(
      (d) => `<div class="card fav-row">
  ${logo(d.name, "md")}
  <div class="grow">
    <b><a href="/distros/${d.id}">${esc(d.name)}</a></b>
    <p class="muted">${esc(d.base)} • ${esc(d.desktop)}</p>
  </div>
  <form method="POST" action="/distros/${d.id}/favorite"><button class="alt">Remove</button></form>
</div>`,
    )
    .join("");
}

function profilePage(req, { user, favorites, logs, counts, canEdit }) {
  const theme = themeVars(user.accent);

  const stats = [
    stat("⭐", favorites.length, "Favorite distros"),
    stat("📓", logs.length, "Log entries"),
    stat("💬", counts.posts, "Total posts"),
    stat("🐧", counts.distros, "Distros added"),
  ].join("");

  return layout(
    req,
    "Profile",
    `<section class="hero profile-hero">
  <span class="avatar xl">${esc(user.fname[0])}</span>
  <div class="hero-text">
    <p class="eyebrow">${esc(user.role)} • @${esc(user.username)}</p>
    <h1>${esc(user.fname)} ${esc(user.lname)}</h1>
    ${user.bio ? `<p class="hero-sub">${esc(user.bio)}</p>` : ""}
  </div>
</section>

<section class="stats">${stats}</section>

${themeStudio(theme.accent)}

<div class="split">
  <section class="card">
    <h3>📝 About Me</h3>
    <form method="POST" action="/profile">
      <div class="form-group">
        <textarea name="bio" rows="4" placeholder="Tell everyone about your Linux journey...">${esc(user.bio)}</textarea>
      </div>
      <button class="btn">💾 Save bio</button>
    </form>
  </section>
  <section>
    <h3 class="section-title" style="margin-top:0">⭐ Favorite Distros</h3>
    ${favoriteRows(favorites)}
  </section>
</div>

<div class="spread">
  <h2 class="section-title">📓 My Linux Experience Log</h2>
  <a class="btn" href="/posts/new?kind=experience">➕ Log experience</a>
</div>
${postCards(logs, canEdit) || empty("Nothing logged yet. Record your first install, tweak, or lesson learned!")}`,
  );
}

module.exports = { profilePage };