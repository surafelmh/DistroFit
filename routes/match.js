const express = require("express");
const db = require("../db/pool");
const { USE_CASES } = require("../lib/constants");
const { toList } = require("../lib/format");
const { scoreDistro } = require("../lib/scoring");
const { matchPage } = require("../views/match");

const router = express.Router();

//Defaults used when a quiz answer is missing
const DEFAULT_LEVEL = 1;
const DEFAULT_RAM = 8;
const DEFAULT_STORAGE = 128;

router.get("/match", async (req, res) => {
  const { query } = req;

  const input = {
    level: +query.level || 0,
    ram: Number(query.ram) || 0,
    storage: Number(query.storage) || 0,
    uses: toList(query.uses).filter((u) => USE_CASES.includes(u)),
  };
  const calcInput = {
    level: input.level || DEFAULT_LEVEL,
    ram: input.ram || DEFAULT_RAM,
    storage: input.storage || DEFAULT_STORAGE,
    uses: input.uses,
  };

  let ranked = null;
  if (query.go !== undefined) {
    const [distros] = await db.query("SELECT * FROM distros");
    ranked = distros
      .map((distro) => ({ distro, score: scoreDistro(distro, calcInput) }))
      .sort((a, b) => b.score.percent - a.score.percent);
  }

  res.send(matchPage(req, { input, ranked, calcInput }));
});

module.exports = router;