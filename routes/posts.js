const express = require("express");
const db = require("../db/pool");
const { KINDS } = require("../lib/constants");
const { canEditFor, canModify } = require("../lib/auth");
const { messagePage } = require("../views/layout");
const { postFormPage, boardPage } = require("../views/posts");

const router = express.Router();

const NOT_ALLOWED = "Not allowed";
const MAX_REPLY_LENGTH = 2000;

//Turns a form body into the column values shared by insert and update
const postFields = (body) => [
  KINDS[body.kind] ? body.kind : "discussion",
  body.distro_id || null,
  String(body.title ?? ""),
  body.body,
  body.kind === "review" && +body.rating >= 1 && +body.rating <= 5
    ? +body.rating
    : null,
];

async function renderPostForm(req, post, action, heading) {
  const [distros] = await db.query(
    "SELECT id, name FROM distros ORDER BY name",
  );
  return postFormPage(req, post, distros, action, heading);
}

async function findPostReplies(posts) {
  const repliesByPost = new Map(posts.map((post) => [post.id, []]));
  if (!posts.length) return repliesByPost;

  const [replies] = await db.query(
    `SELECT r.post_id, r.body, r.created_at, u.username
    FROM replies r
    JOIN users u ON u.id=r.user_id
    WHERE r.post_id IN (?)
    ORDER BY r.created_at, r.id`,
    [posts.map((post) => post.id)],
  );
  for (const reply of replies) {
    repliesByPost.get(reply.post_id).push(reply);
  }
  return repliesByPost;
}

//Board with filter and sidebar stats
router.get("/board", async (req, res) => {
  const kind = KINDS[req.query.kind] ? req.query.kind : "";

  const [posts] = await db.query(
    `SELECT p.*, u.username, d.name AS distro_name
    FROM posts p
    JOIN users u ON u.id=p.user_id
    LEFT JOIN distros d ON d.id=p.distro_id
    WHERE p.kind LIKE ?
    ORDER BY p.created_at DESC, p.id DESC`,
    [`%${kind}`],
  );
  const repliesByPost = await findPostReplies(posts);

  const [topRated] = await db.query(
    `SELECT d.id, d.name, AVG(p.rating) avg_rating, COUNT(*) n
    FROM posts p
    JOIN distros d ON d.id=p.distro_id
    WHERE p.rating IS NOT NULL
    GROUP BY d.id, d.name
    ORDER BY avg_rating DESC, n DESC
    LIMIT 5`,
  );
  const [[totals]] = await db.query(
    "SELECT COUNT(*) posts, COUNT(DISTINCT user_id) people FROM posts",
  );

  res.send(
    boardPage(req, {
      posts,
      repliesByPost,
      kind,
      topRated,
      totals,
      canEdit: canEditFor(req),
    }),
  );
});

//Create post
router.get("/posts/new", async (req, res) => {
  const post = {
    distro_id: req.query.distro_id,
    kind: KINDS[req.query.kind] ? req.query.kind : "discussion",
  };
  res.send(await renderPostForm(req, post, "/posts", "New Post"));
});

router.post("/posts", async (req, res) => {
  const [kind, distroId, title, body, rating] = postFields(req.body);

  await db.query(
    "INSERT INTO posts (kind, distro_id, title, body, rating, user_id) VALUES (?,?,?,?,?,?)",
    [kind, distroId, title, body, rating, req.session.userId],
  );
  res.redirect(kind === "experience" ? "/profile" : "/board");
});

router.post("/posts/:id/replies", async (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isSafeInteger(postId) || postId < 1) {
    return res.status(404).send("Post not found.");
  }

  const body = typeof req.body?.reply === "string" ? req.body.reply.trim() : "";
  if (!body || body.length > MAX_REPLY_LENGTH) {
    return res.status(400).send("Enter a reply of 1 to 2,000 characters.");
  }

  const [result] = await db.query(
    `INSERT INTO replies (post_id, user_id, body)
    SELECT id, ?, ? FROM posts WHERE id=?`,
    [req.session.userId, body, postId],
  );
  if (!result.affectedRows) return res.status(404).send("Post not found.");

  res.redirect(303, `/board#post-${postId}`);
});

//Edit posts
router.get("/posts/:id/edit", async (req, res) => {
  const [[post]] = await db.query("SELECT * FROM posts WHERE id=?", [
    req.params.id,
  ]);
  if (!post) return res.redirect("/board");

  if (!canEditFor(req)(post.user_id)) {
    return res
      .status(403)
      .send(messagePage(req, "Forbidden", "You can only edit your own posts."));
  }

  res.send(
    await renderPostForm(req, post, `/posts/${post.id}/update`, "Edit Post"),
  );
});

router.post("/posts/:id/update", async (req, res) => {
  if (!(await canModify(req, "posts", req.params.id))) {
    return res.status(403).send(NOT_ALLOWED);
  }

  await db.query(
    "UPDATE posts SET kind=?, distro_id=?, title=?, body=?, rating=? WHERE id=?",
    [...postFields(req.body), req.params.id],
  );
  res.redirect("/board");
});

//Delete post
router.post("/posts/:id/delete", async (req, res) => {
  if (!(await canModify(req, "posts", req.params.id))) {
    return res.status(403).send(NOT_ALLOWED);
  }

  await db.query("DELETE FROM posts WHERE id=?", [req.params.id]);
  res.redirect(req.get("referer") || "/board");
});

module.exports = router;