const express = require("express");
const db = require("../db/pool");
const { canEditFor } = require("../lib/auth");
const { homePage } = require("../views/home");

const router = express.Router();

router.get("/home", async (req, res) => {
  const [[counts]] = await db.query(
    `SELECT
      (SELECT COUNT(*) FROM distros) distros,
      (SELECT COUNT(*) FROM posts) posts,
      (SELECT COUNT(*) FROM users) users,
      (SELECT COUNT(*) FROM favorites WHERE user_id=?) favs`,
    [req.session.userId],
  );
  const [featured] = await db.query(
    "SELECT * FROM distros ORDER BY RAND() LIMIT 3",
  );
  const [recent] = await db.query(
    `SELECT p.*, u.username, d.name AS distro_name
    FROM posts p
    JOIN users u ON u.id=p.user_id
    LEFT JOIN distros d ON d.id=p.distro_id
    ORDER BY p.created_at DESC, p.id DESC
    LIMIT 3`,
  );

  res.send(
    homePage(req, { counts, featured, recent, canEdit: canEditFor(req) }),
  );
});

module.exports = router;