const express = require("express");
const db = require("../db/pool");
const { toList } = require("../lib/format");
const { comparePage } = require("../views/compare");

const router = express.Router();

router.get("/compare", async (req, res) => {
  const [allDistros] = await db.query("SELECT * FROM distros ORDER BY name");

  const ids = toList(req.query.ids).map(Number);
  const ram = Number(req.query.ram) || 0;
  const storage = Number(req.query.storage) || 0;
  const picked = allDistros.filter((d) => ids.includes(d.id));

  res.send(comparePage(req, { allDistros, ids, picked, ram, storage }));
});

module.exports = router;