const {
  LEVELS,
  LEVEL_ICONS,
  USES,
  USE_CASES,
  EXPERIENCE_OPTIONS,
  RAM_OPTIONS,
  STORAGE_OPTIONS,
} = require("../lib/constants");
const { esc, label } = require("../lib/format");
const {
  HARDWARE_POINTS,
  EXPERIENCE_POINTS,
  NEEDS_POINTS,
  verdict,
} = require("../lib/scoring");
const { logo, opt, hero } = require("./components");
const { layout } = require("./layout");

const levelName = (level) => String(LEVELS[level]).toLowerCase();

const statusMark = (ok) =>
  ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>';

function scoreRow(icon, title, points, max, text) {
  return `<div class="why-row">
  <div class="why-head"><b>${icon} ${title}</b><span>${points} / ${max} pts</span></div>
  <div class="bar"><div style="width:${(points / max) * 100}%"></div></div>
  <p>${text}</p>
</div>`;
}

function hardwareText(distro, score, input) {
  const requirements = `<span>RAM: needs ${distro.min_ram} GB, you have ${input.ram} GB ${statusMark(score.ramOk)}</span> • <span>Storage: needs ${distro.min_storage} GB, you have ${input.storage} GB ${statusMark(score.storageOk)}</span>`;
  const explanation =
    score.hardware === HARDWARE_POINTS
      ? "Your hardware meets every requirement, so you earn full points."
      : "Your hardware falls short of the minimum, so points are reduced in proportion to the gap.";
  return `${requirements}<br>${explanation}`;
}

function experienceText(distro, input) {
  const needed = levelName(distro.difficulty);
  const chosen = levelName(input.level);

  if (input.level >= distro.difficulty) {
    return `This is a ${needed}-level distro and you chose ${chosen}, so it's a comfortable fit.`;
  }
  return `This is a ${needed}-level distro but you chose ${chosen}. It will take extra learning, so 15 points are removed for each level of difference.`;
}

function needsText(score, input) {
  if (!input.uses.length) {
    return "You didn't pick any specific use cases, so every distro earns full points here.";
  }

  const hits = score.hit
    .map((u) => `<span class="badge hit">✓ ${label(u)}</span>`)
    .join("");
  const misses = score.miss
    .map((u) => `<span class="badge miss">✗ ${label(u)}</span>`)
    .join("");
  return `Covers ${score.hit.length} of your ${input.uses.length} picks. ${hits}${misses}`;
}

function resultCard({ distro, score }, index, input) {
  return `<details class="result" ${index === 0 ? "open" : ""}>
<summary>
  <span class="rank">#${index + 1}</span>${logo(distro.name, "md")}
  <span class="r-main">
    <b>${esc(distro.name)}</b>
    <small>${verdict(score.percent)} • ${esc(distro.base)} • ${esc(distro.desktop)}</small>
    <span class="bar"><span style="width:${score.percent}%"></span></span>
  </span>
  <span class="pct">${score.percent}%</span><span class="chev">▾</span>
</summary>
<div class="why">
  <h4>Why ${esc(distro.name)} Scored ${score.percent}%</h4>
  ${scoreRow("🧠", "Hardware Fit", score.hardware, HARDWARE_POINTS, hardwareText(distro, score, input))}
  ${scoreRow("🎓", "Experience Fit", score.experience, EXPERIENCE_POINTS, experienceText(distro, input))}
  ${scoreRow("🎯", "Daily Needs", score.needs, NEEDS_POINTS, needsText(score, input))}
  <div class="row">
    <a class="btn" href="/distros/${distro.id}">View Distro</a>
    <a class="btn alt" href="/compare?ids=${distro.id}">Compare</a>
  </div>
</div>
</details>`;
}

const step = (number, title, sub) => `
<div class="step-head">
  <span class="step-num">${number}</span>
  <div><h3>${title}</h3>${sub ? `<p class="muted">${sub}</p>` : ""}</div>
</div>`;

function quizForm(input) {
  const experienceOptions = EXPERIENCE_OPTIONS.map(([level, text]) =>
    opt({
      name: "level",
      value: level,
      checked: input.level === level,
      icon: LEVEL_ICONS[level],
      title: LEVELS[level],
      sub: text,
      required: true,
    }),
  ).join("");

  const ramOptions = RAM_OPTIONS.map(([gb, text]) =>
    opt({
      name: "ram",
      value: gb,
      checked: input.ram === gb,
      title: gb === 32 ? "32+ GB" : gb + " GB",
      sub: text,
      required: true,
    }),
  ).join("");

  const storageOptions = STORAGE_OPTIONS.map(([gb, text]) =>
    opt({
      name: "storage",
      value: gb,
      checked: input.storage === gb,
      title: gb === 1024 ? "1 TB+" : gb + " GB",
      sub: text,
      required: true,
    }),
  ).join("");

  const useOptions = USE_CASES.map((u) =>
    opt({
      type: "checkbox",
      name: "uses",
      value: u,
      checked: input.uses.includes(u),
      icon: USES[u].icon,
      title: label(u),
      sub: USES[u].sub,
    }),
  ).join("");

  return `<form class="quiz" method="GET" action="/match">
  <input type="hidden" name="go" value="1">
  <div class="progress">
    <div class="progress-bar"><div id="quizBar"></div></div>
    <span id="quizText">0 of 3 required steps done</span>
  </div>
  <section class="card q">
    ${step(1, "How much Linux experience do you have?")}
    <div class="opts big">${experienceOptions}</div>
  </section>
  <section class="card q">
    ${step(2, "How much RAM does your computer have?")}
    <div class="opts">${ramOptions}</div>
  </section>
  <section class="card q">
    ${step(3, "How much storage does your device have?")}
    <div class="opts">${storageOptions}</div>
  </section>
  <section class="card q">
    ${step(4, "What will you use it for?", "Pick as many as you like (optional).")}
    <div class="opts big">${useOptions}</div>
  </section>
  <button class="btn xl">Find my matches</button>
</form>`;
}

function matchPage(req, { input, ranked, calcInput }) {
  const results = ranked
    ? `<h2 class="section-title" id="results">🏆 Your Matches</h2>
${ranked.map((r, i) => resultCard(r, i, calcInput)).join("")}`
    : "";

  return layout(
    req,
    "Find My Distro",
    `${hero({ title: "Find My Distro", art: "🎯" })}
${quizForm(input)}${results}`,
  );
}

module.exports = { matchPage };