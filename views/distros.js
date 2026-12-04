const { LEVELS, LEVEL_ICONS, USES, USE_CASES } = require("../lib/constants");
const { esc, label } = require("../lib/format");
const { logo, badges, opt, deleteForm, hero, empty } = require("./components");
const { distroCard, postCards } = require("./cards");
const { layout } = require("./layout");

function catalogPage(req, { distros, query, use, canEdit }) {
  const heroHtml = hero({
    title: "Explore Every Distro",
    actions: `<a class="btn light" href="/distros/new">➕ Add distro</a>`,
    art: "📚",
  });

  const searchParam = query ? "q=" + encodeURIComponent(query) : "";
  const allLink = `/distros${searchParam ? "?" + searchParam : ""}`;
  const useLinks = USE_CASES.map((u) => {
    const href = `/distros?use=${u}${searchParam ? "&" + searchParam : ""}`;
    return `<a class="pill ${u === use ? "active" : ""}" href="${href}">${USES[u].icon} ${label(u)}</a>`;
  }).join("");

  const cards = distros.map((d) => distroCard(d, canEdit(d.user_id))).join("");

  return layout(
    req,
    "Catalog",
    `${heroHtml}
<form class="card filter" method="GET">
  <input type="text" name="q" value="${esc(query)}" placeholder="🔍 Search by name...">
  <div class="chip-row">
    <a class="pill ${use ? "" : "active"}" href="${allLink}">All</a>
    ${useLinks}
  </div>
</form>
<div class="grid">${cards || empty("No distros found. Try a different search.")}</div>`,
  );
}

function distroFormPage(req, distro, action, heading) {
  const selectedUses = (distro.use_cases || "").split(",");

  const difficultyOptions = Object.entries(LEVELS)
    .map(([level, name]) =>
      opt({
        name: "difficulty",
        value: level,
        checked: +(distro.difficulty || 1) === +level,
        icon: LEVEL_ICONS[level],
        title: name,
        small: true,
      }),
    )
    .join("");

  const useOptions = USE_CASES.map((u) =>
    opt({
      type: "checkbox",
      name: "use_cases",
      value: u,
      checked: selectedUses.includes(u),
      icon: USES[u].icon,
      title: label(u),
      small: true,
    }),
  ).join("");

  return layout(
    req,
    heading,
    `${hero({ title: heading, art: "🛠️" })}
<div class="split">
  <form class="card" method="POST" action="${action}">
    <div class="form-group">
      <label>Name</label>
      <input type="text" name="name" value="${esc(distro.name)}" required>
    </div>
    <div class="row">
      <div class="form-group grow">
        <label>Based on</label>
        <input type="text" name="base" value="${esc(distro.base)}" placeholder="Debian, Arch...">
      </div>
      <div class="form-group grow">
        <label>Desktop environment</label>
        <input type="text" name="desktop" value="${esc(distro.desktop)}" placeholder="GNOME, KDE...">
      </div>
    </div>
    <div class="row">
      <div class="form-group grow">
        <label>Min RAM (GB)</label>
        <input type="number" step="0.5" min="0.5" name="min_ram" value="${esc(distro.min_ram ?? 2)}" required>
      </div>
      <div class="form-group grow">
        <label>Min storage (GB)</label>
        <input type="number" step="1" min="1" name="min_storage" value="${esc(distro.min_storage ?? 20)}" required>
      </div>
    </div>
    <div class="form-group">
      <label>Difficulty</label>
      <div class="opts">${difficultyOptions}</div>
    </div>
    <div class="form-group">
      <label>Good for</label>
      <div class="opts">${useOptions}</div>
    </div>
    <div class="form-group">
      <label>Bio / description</label>
      <textarea name="description" rows="4" placeholder="A short, descriptive bio...">${esc(distro.description)}</textarea>
    </div>
    <div class="row">
      <button class="btn">💾 Save</button>
      <a class="btn alt" href="/distros">Cancel</a>
    </div>
  </form>
  <aside class="card side">
    <h3>💡 Tips</h3>
    <ul class="tips">
      <li>Use the <b>minimum</b> RAM and storage the official docs recommend.</li>
      <li>Pick <b>Beginner</b> only if a new user could install and use it without a terminal.</li>
      <li>A good bio is two sentences: what it is, and who it's for.</li>
    </ul>
  </aside>
</div>`,
  );
}

const spec = (icon, title, value) => `
<div class="spec">
  <span>${icon}</span><small>${title}</small><b>${value}</b>
</div>`;

function distroDetailPage(req, { distro, isFavorite, posts, canEdit }) {
  const ownerActions = canEdit(distro.user_id)
    ? `<div class="row" style="margin-top:1rem">
  <a class="btn alt" href="/distros/${distro.id}/edit">✏️ Edit</a>
  ${deleteForm(`/distros/${distro.id}/delete`)}
</div>`
    : "";

  const specs = [
    spec("🖥️", "Desktop", esc(distro.desktop)),
    spec("🧠", "Min RAM", distro.min_ram + " GB"),
    spec("💾", "Min storage", distro.min_storage + " GB"),
    spec(
      LEVEL_ICONS[distro.difficulty],
      "Difficulty",
      LEVELS[distro.difficulty],
    ),
  ].join("");

  return layout(
    req,
    distro.name,
    `<section class="hero detail">
  ${logo(distro.name, "xl")}
  <div class="hero-text">
    <p class="eyebrow">${esc(distro.base)} family</p>
    <h1>${esc(distro.name)}</h1>
    <p class="hero-sub">${esc(distro.description)}</p>
    <div class="row hero-actions">
      <form method="POST" action="/distros/${distro.id}/favorite">
        <button class="btn light">${isFavorite ? "★ Remove favorite" : "☆ Add to favorites"}</button>
      </form>
      <a class="btn ghost" href="/posts/new?distro_id=${distro.id}">✍️ Write a review</a>
    </div>
  </div>
</section>

<section class="specs">${specs}</section>

<div class="card">
  <h3>Good For</h3>
  <div class="badges big">${badges(distro.use_cases) || '<span class="muted">Not specified</span>'}</div>
  ${ownerActions}
</div>

<h2 class="section-title">Community Posts about ${esc(distro.name)}</h2>
${postCards(posts, canEdit) || empty("Nothing yet. Be the first to write a review!")}`,
  );
}

module.exports = { catalogPage, distroFormPage, distroDetailPage };