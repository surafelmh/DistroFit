const express = require("express");
const db = require("../db/pool");
const { USE_CASES } = require("../lib/constants");
const { canEditFor, canModify } = require("../lib/auth");
const { toList } = require("../lib/format");
const { messagePage } = require("../views/layout");
const {
  catalogPage,
  distroFormPage,
  distroDetailPage,
} = require("../views/distros");

const router = express.Router();

const NOT_ALLOWED = "Not allowed";

//Turns a form body into the column values shared by insert and update
const distroFields = (body) => [
  String(body.name ?? ""),
  String(body.base ?? ""),
  String(body.desktop ?? ""),
  Number(body.min_ram) || 1,
  Number(body.min_storage) || 1,
  [1, 2, 3].includes(+body.difficulty) ? +body.difficulty : 1,
  toList(body.use_cases)
    .filter((u) => USE_CASES.includes(u))
    .join(","),
  body.description,
];

async function findDistro(id) {
  const [[distro]] = await db.query("SELECT * FROM distros WHERE id=?", [id]);
  return distro;
}

//Catalog with search and filter
router.get("/distros", async (req, res) => {
  const query = (req.query.q || "").trim();
  const use = USE_CASES.includes(req.query.use) ? req.query.use : "";

  const [distros] = await db.query(
    "SELECT * FROM distros WHERE name LIKE ? AND use_cases LIKE ? ORDER BY name",
    [`%${query}%`, `%${use}%`],
  );

  res.send(catalogPage(req, { distros, query, use, canEdit: canEditFor(req) }));
});

//Creates a  distro
router.get("/distros/new", (req, res) => {
  res.send(distroFormPage(req, {}, "/distros", "Add a Distro"));
});

router.post("/distros", async (req, res) => {
  const [result] = await db.query(
    "INSERT INTO distros (name, base, desktop, min_ram, min_storage, difficulty, use_cases, description, user_id) VALUES (?,?,?,?,?,?,?,?,?)",
    [...distroFields(req.body), req.session.userId],
  );
  res.redirect("/distros/" + result.insertId);
});

//Distro detail page with related posts
router.get("/distros/:id", async (req, res) => {
  const distro = await findDistro(req.params.id);

  if (!distro) {
    return res
      .status(404)
      .send(messagePage(req, "Not Found", "Distro not found."));
  }

  const [[favorite]] = await db.query(
    "SELECT COUNT(*) c FROM favorites WHERE user_id=? AND distro_id=?",
    [req.session.userId, distro.id],
  );
  const [posts] = await db.query(
    `SELECT p.*, u.username, ? AS distro_name
    FROM posts p
    JOIN users u ON u.id=p.user_id
    WHERE p.distro_id=?
    ORDER BY p.created_at DESC`,
    [distro.name, distro.id],
  );

  res.send(
    distroDetailPage(req, {
      distro,
      isFavorite: Boolean(favorite.c),
      posts,
      canEdit: canEditFor(req),
    }),
  );
});

//Edit distro
router.get("/distros/:id/edit", async (req, res) => {
  const distro = await findDistro(req.params.id);
  if (!distro) return res.redirect("/distros");

  if (!canEditFor(req)(distro.user_id)) {
    return res
      .status(403)
      .send(
        messagePage(req, "Forbidden", "You can only edit distros you added."),
      );
  }

  res.send(
    distroFormPage(req, distro, `/distros/${distro.id}/update`, "Edit Distro"),
  );
});

router.post("/distros/:id/update", async (req, res) => {
  if (!(await canModify(req, "distros", req.params.id))) {
    return res.status(403).send(NOT_ALLOWED);
  }

  await db.query(
    "UPDATE distros SET name=?, base=?, desktop=?, min_ram=?, min_storage=?, difficulty=?, use_cases=?, description=? WHERE id=?",
    [...distroFields(req.body), req.params.id],
  );
  res.redirect("/distros/" + req.params.id);
});

//Delete distro
router.post("/distros/:id/delete", async (req, res) => {
  const { id } = req.params;

  if (!(await canModify(req, "distros", id))) {
    return res.status(403).send(NOT_ALLOWED);
  }

  await db.query("DELETE FROM distros WHERE id=?", [id]);
  await db.query("DELETE FROM favorites WHERE distro_id=?", [id]);
  await db.query("UPDATE posts SET distro_id=NULL WHERE distro_id=?", [id]);
  res.redirect("/distros");
});

//Favorites
router.post("/distros/:id/favorite", async (req, res) => {
  const { userId } = req.session;

  const [result] = await db.query(
    "DELETE FROM favorites WHERE user_id=? AND distro_id=?",
    [userId, req.params.id],
  );
  if (!result.affectedRows) {
    await db.query("INSERT IGNORE INTO favorites VALUES (?,?)", [
      userId,
      req.params.id,
    ]);
  }
  res.redirect(req.get("referer") || "/profile");
});

module.exports = router;