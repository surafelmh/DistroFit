const { LEVELS, KINDS } = require("../lib/constants");
const { esc, formatDate, truncate } = require("../lib/format");
const { logo, pips, badges, deleteForm } = require("./components");

function distroCard(distro, editable) {
  const ownerActions = editable
    ? `<a class="btn alt" href="/distros/${distro.id}/edit">✏️ Edit</a>
${deleteForm(`/distros/${distro.id}/delete`)}`
    : "";

  return `<article class="card distro-card">
  <div class="dc-top">
    ${logo(distro.name)}
    <div>
      <h3><a href="/distros/${distro.id}">${esc(distro.name)}</a></h3>
      <p class="muted">${esc(distro.base)} • ${esc(distro.desktop)}</p>
    </div>
  </div>
  <p class="dc-desc">${esc(truncate(distro.description))}</p>
  <div class="chips">
    <span class="chip">🧠 ${distro.min_ram} GB RAM</span>
    <span class="chip">💾 ${distro.min_storage} GB</span>
    <span class="chip">${pips(distro.difficulty)} ${LEVELS[distro.difficulty]}</span>
  </div>
  <div class="badges">${badges(distro.use_cases)}</div>
  <div class="row actions">
    <a class="btn" href="/distros/${distro.id}">View details</a>
    ${ownerActions}
  </div>
</article>`;
}

function postReplies(postId, replies) {
  const replyList = replies
    .map(
      (reply) => `<div class="post-reply">
  <b>${esc(reply.username)}</b> <small class="muted">${formatDate(reply.created_at)}</small>
  <p class="post-body">${esc(reply.body)}</p>
</div>`,
    )
    .join("");

  return `<div class="post-replies">
${replyList}
<details>
  <summary class="btn alt">Reply</summary>
  <form method="POST" action="/posts/${postId}/replies">
    <div class="form-group">
      <label for="reply-${postId}">Your reply</label>
      <textarea id="reply-${postId}" name="reply" rows="3" maxlength="2000" required></textarea>
    </div>
    <button type="submit" class="btn">Post reply</button>
  </form>
</details>
</div>`;
}

//Renders a list of posts as cards, optionally with replies
function postCards(posts, canEdit, repliesByPost) {
  return posts
    .map((post) => {
      const anchor = repliesByPost ? ` id="post-${post.id}"` : "";
      const distroLink = post.distro_name
        ? ` • <a href="/distros/${post.distro_id}">${esc(post.distro_name)}</a>`
        : "";
      const stars = post.rating
        ? `<span class="badge stars">${"★".repeat(post.rating)}${"☆".repeat(5 - post.rating)}</span>`
        : "";
      const ownerActions = canEdit(post.user_id)
        ? `<div class="row">
  <a class="btn alt" href="/posts/${post.id}/edit">✏️ Edit</a>
  ${deleteForm(`/posts/${post.id}/delete`)}
</div>`
        : "";
      const replies = repliesByPost
        ? postReplies(post.id, repliesByPost.get(post.id))
        : "";

      return `<article class="card post"${anchor}>
  <div class="post-head">
    <span class="avatar sm">${esc((post.username || "?")[0])}</span>
    <div>
      <h3>${esc(post.title)}</h3>
      <p class="muted">${esc(post.username)} • ${formatDate(post.created_at)}${distroLink}</p>
    </div>
    <span class="post-tags"><span class="badge kind-${post.kind}">${KINDS[post.kind]}</span>${stars}</span>
  </div>
  <p class="post-body">${esc(post.body)}</p>
  ${ownerActions}
  ${replies}
</article>`;
    })
    .join("");
}

module.exports = { distroCard, postReplies, postCards };