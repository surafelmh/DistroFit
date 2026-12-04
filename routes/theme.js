const express = require("express");
const db = require("../db/pool");
const { isHexColor } = require("../lib/theme");

const router = express.Router();

//Theme change from the nav on any page
router.post("/theme", async (req, res) => {
  const { accent } = req.body;

  if (isHexColor(accent)) {
    await db.query("UPDATE users SET accent=? WHERE id=?", [
      accent,
      req.session.userId,
    ]);
    req.session.accent = accent;
  }
  res.redirect(req.get("referer") || "/profile");
});

module.exports = router;