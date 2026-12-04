const { DEFAULT_ACCENT } = require("./constants");

const isHexColor = (color) => /^#[0-9a-fA-F]{6}$/.test(color || "");

//Mirrored in public/app.js for the live preview
function themeVars(hex) {
  if (!isHexColor(hex)) hex = DEFAULT_ACCENT;

  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;

  const isLight = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
  const mix = (target, amount) =>
    "#" +
    [r, g, b]
      .map((v) =>
        Math.round(v + (target - v) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");

  return {
    accent: hex,
    accent2: isLight ? mix(255, 0.3) : mix(0, 0.4),
    on: isLight ? "#1b1f2a" : "#ffffff",
  };
}

module.exports = { isHexColor, themeVars };