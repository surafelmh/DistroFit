const { esc } = require("../lib/format");
const { hero, stat, tile, empty } = require("./components");
const { distroCard, postCards } = require("./cards");
const { layout } = require("./layout");

function homePage(req, { counts, featured, recent, canEdit }) {
  const heroHtml = hero({
    title: `Hello, ${esc(req.session.fname)}! 👋`,
    actions: `<a class="btn light" href="/match">🎯 Take the quiz</a><a class="btn ghost" href="/distros">Browse catalog</a>`,
  });

  const stats = [
    stat("🐧", counts.distros, "Distros in catalog"),
    stat("💬", counts.posts, "Community posts"),
    stat("👥", counts.users, "Members"),
    stat("⭐", counts.favs, "Your favorites"),
  ].join("");

  const tiles = [
    tile(
      "/match",
      "🎯",
      "Find My Distro",
      "Take the quiz and get ranked matches",
    ),
    tile("/compare", "⚖️", "Compare Distros", "Put distros side by side"),
    tile("/distros", "📚", "Browse catalog", "Explore every distro profile"),
    tile("/board", "💬", "Join discussions", "Share reviews, tips & stories"),
  ].join("\n");

  return layout(
    req,
    "Home",
    `${heroHtml}
<section class="stats">${stats}</section>

<h2 class="section-title">Jump Right In</h2>
<section class="tiles">${tiles}</section>

<h2 class="section-title">Featured Distros</h2>
<section class="grid">${featured.map((d) => distroCard(d, false)).join("")}</section>

<div class="spread">
  <h2 class="section-title">Latest from the Community</h2>
  <a class="btn alt" href="/board">View all</a>
</div>
${postCards(recent, canEdit) || empty("No posts yet — be the first to share!")}`,
  );
}

module.exports = { homePage };