const express = require("express");
const db = require("../db/pool");
const { canEditFor } = require("../lib/auth");
const { profilePage } = require("../views/profile");

const router = express.Router();

router.get("/profile", async (req, res) => {
  const userId = req.session.userId;

  const [[user]] = await db.query("SELECT * FROM users WHERE id=?", [userId]);
  const [favorites] = await db.query(
    `SELECT d.*
    FROM favorites f
    JOIN distros d ON d.id=f.distro_id
    WHERE f.user_id=?
    ORDER BY d.name`,
    [userId],
  );
  const [logs] = await db.query(
    `SELECT p.*, d.name AS distro_name, ? AS username
    FROM posts p
    LEFT JOIN distros d ON d.id=p.distro_id
    WHERE p.user_id=? AND p.kind='experience'
    ORDER BY p.created_at DESC, p.id DESC`,
    [user.username, userId],
  );
  const [[counts]] = await db.query(
    `SELECT
      (SELECT COUNT(*) FROM posts WHERE user_id=?) posts,
      (SELECT COUNT(*) FROM distros WHERE user_id=?) distros`,
    [userId, userId],
  );

  res.send(
    profilePage(req, {
      user,
      favorites,
      logs,
      counts,
      canEdit: canEditFor(req),
    }),
  );
});

router.post("/profile", async (req, res) => {
  await db.query("UPDATE users SET bio=? WHERE id=?", [
    req.body.bio,
    req.session.userId,
  ]);
  res.redirect("/profile");
});

module.exports = router;