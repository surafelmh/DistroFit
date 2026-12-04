const { LEVELS } = require("../lib/constants");
const { esc, useList } = require("../lib/format");
const { logo, pips, opt, hero } = require("./components");
const { layout } = require("./layout");

const compatibility = (ok) =>
  ok
    ? '<span class="ok">✓ Compatible</span>'
    : '<span class="no">✗ Too low</span>';

function comparisonTable(picked, ram, storage) {
  if (!picked.length) return "";

  const row = (title, cell) =>
    `<tr><th>${title}</th>${picked.map((d) => `<td>${cell(d)}</td>`).join("")}</tr>`;

  const headers = picked
    .map(
      (d) =>
        `<th class="colhead">${logo(d.name, "md")}<a href="/distros/${d.id}">${esc(d.name)}</a></th>`,
    )
    .join("");

  const hardwareRow =
    ram && storage
      ? row("Your hardware", (d) =>
          compatibility(ram >= d.min_ram && storage >= d.min_storage),
        )
      : "";

  return `<h2 class="section-title">Side by Side</h2>
<div class="card flush">
<table class="compare">
  <tr><th></th>${headers}</tr>
  ${row("About", (d) => `<p class="bio">${esc(d.description) || "No bio has been written for this distro yet."}</p>`)}
  ${row("Based on", (d) => esc(d.base))}
  ${row("Desktop", (d) => esc(d.desktop))}
  ${row("Min RAM", (d) => d.min_ram + " GB")}
  ${row("Min storage", (d) => d.min_storage + " GB")}
  ${row("Difficulty", (d) => `${pips(d.difficulty)} ${LEVELS[d.difficulty]}`)}
  ${row("Good for", (d) => esc(useList(d.use_cases)))}
  ${hardwareRow}
</table>
</div>`;
}

function comparePage(req, { allDistros, ids, picked, ram, storage }) {
  const distroOptions = allDistros
    .map((d) =>
      opt({
        type: "checkbox",
        name: "ids",
        value: d.id,
        checked: ids.includes(d.id),
        icon: logo(d.name, "md"),
        title: d.name,
        sub: `${d.base} • ${d.desktop}`,
      }),
    )
    .join("");

  return layout(
    req,
    "Compare",
    `${hero({ title: "Compare Distros", art: "⚖️" })}
<form method="GET" action="/compare">
  <section class="card q">
    <div class="step-head">
      <span class="step-num">1</span>
      <div>
        <h3>Choose Your Distros</h3>
        <p class="muted"><span id="pickCount">${picked.length}</span> selected</p>
      </div>
    </div>
    <div class="opts">${distroOptions}</div>
  </section>
  <section class="card q">
    <div class="step-head">
      <span class="step-num">2</span>
      <div><h3>Your Hardware (Optional)</h3></div>
    </div>
    <div class="row">
      <div class="form-group grow">
        <label> Your RAM (GB)</label>
        <input type="number" step="0.5" name="ram" value="${ram || ""}" placeholder="e.g. 8">
      </div>
      <div class="form-group grow">
        <label> Your Storage (GB)</label>
        <input type="number" name="storage" value="${storage || ""}" placeholder="e.g. 128">
      </div>
    </div>
  </section>
  <button class="btn xl">⚖️ Compare selected</button>
</form>
${comparisonTable(picked, ram, storage)}`,
  );
}

module.exports = { comparePage };