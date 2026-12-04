const { KINDS, KIND_ICONS } = require("../lib/constants");
const { esc } = require("../lib/format");
const { logo, opt, hero, empty } = require("./components");
const { postCards } = require("./cards");
const { layout } = require("./layout");

function postFormPage(req, post, distros, action, heading) {
  const kindOptions = Object.entries(KINDS)
    .map(([kind, name]) =>
      opt({
        name: "kind",
        value: kind,
        checked: post.kind === kind,
        icon: KIND_ICONS[kind],
        title: name,
        small: true,
      }),
    )
    .join("");

  const distroOptions = distros
    .map((d) => {
      const selected = +post.distro_id === d.id ? "selected" : "";
      return `<option value="${d.id}" ${selected}>${esc(d.name)}</option>`;
    })
    .join("");

  const ratingOptions = [5, 4, 3, 2, 1]
    .map((n) => {
      const selected = +post.rating === n ? "selected" : "";
      return `<option value="${n}" ${selected}>${"★".repeat(n)} (${n})</option>`;
    })
    .join("");

  return layout(
    req,
    heading,
    `${hero({ title: heading, art: "✍️" })}
<div class="split">
  <form class="card" method="POST" action="${action}">
    <div class="form-group">
      <label>What are you posting?</label>
      <div class="opts">${kindOptions}</div>
    </div>
    <div class="row">
      <div class="form-group grow">
        <label>Distro (optional)</label>
        <select name="distro_id">
          <option value="">General</option>
          ${distroOptions}
        </select>
      </div>
      <div class="form-group grow">
        <label>Rating (reviews only)</label>
        <select name="rating">
          <option value="">None</option>
          ${ratingOptions}
        </select>
      </div>
    </div>
    <div class="form-group">
      <label>Title</label>
      <input type="text" name="title" value="${esc(post.title)}" maxlength="120" required>
    </div>
    <div class="form-group">
      <label>Your thoughts</label>
      <textarea name="body" rows="7" required>${esc(post.body)}</textarea>
    </div>
    <div class="row">
      <button class="btn">💾 Save</button>
      <a class="btn alt" href="/board">Cancel</a>
    </div>
  </form>
  <aside class="card side">
    <h3>💡 Posting Tips</h3>
    <ul class="tips">
      <li><b>Reviews:</b> mention your hardware and how long you used it.</li>
      <li><b>Discussions:</b> ask a clear question so others can help.</li>
      <li><b>Experience logs</b> show up on your profile as your personal journey.</li>
    </ul>
  </aside>
</div>`,
  );
}

function boardPage(
  req,
  { posts, repliesByPost, kind, topRated, totals, canEdit },
) {
  const kindLinks = Object.entries(KINDS)
    .map(
      ([k, name]) =>
        `<a class="pill ${k === kind ? "active" : ""}" href="/board?kind=${k}">${name}s</a>`,
    )
    .join("");

  const leaderboard = topRated.length
    ? topRated
        .map(
          (distro, i) => `<a class="rank-row" href="/distros/${distro.id}">
  <span class="rank">${i + 1}</span>${logo(distro.name, "sm")}<span>${esc(distro.name)}</span><b>★ ${Number(distro.avg_rating).toFixed(1)}</b>
</a>`,
        )
        .join("")
    : '<p class="muted">Write a review to start the leaderboard!</p>';

  return layout(
    req,
    "Discussions",
    `${hero({
      title: "Discussion Board",
      actions: `<a class="btn light" href="/posts/new">✍️ New post</a>`,
      art: "💬",
    })}
<div class="split board">
  <div>
    <div class="chip-row" style="margin-bottom:1rem">
      <a class="pill ${kind ? "" : "active"}" href="/board">All</a>
      ${kindLinks}
    </div>
    ${postCards(posts, canEdit, repliesByPost) || empty("No posts yet. Start the conversation!")}
  </div>
  <aside>
    <div class="card side">
      <h3>📊 Community</h3>
      <div class="mini-stats">
        <div><b>${totals.posts}</b><small>Posts</small></div>
        <div><b>${totals.people}</b><small>Contributors</small></div>
      </div>
    </div>
    <div class="card side">
      <h3>🏆 Top Rated Distros</h3>
      ${leaderboard}
    </div>
  </aside>
</div>`,
  );
}

module.exports = { postFormPage, boardPage };