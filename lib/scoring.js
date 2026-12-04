const HARDWARE_POINTS = 40;
const EXPERIENCE_POINTS = 30;
const NEEDS_POINTS = 30;

//Quiz scoring
function scoreDistro(distro, { level, ram, storage, uses }) {
  const ramRatio = Math.min(ram / distro.min_ram, 1);
  const storageRatio = Math.min(storage / distro.min_storage, 1);
  const hardware = Math.round(HARDWARE_POINTS * ramRatio * storageRatio);

  const experienceFactor =
    level >= distro.difficulty ? 1 : 1 - (distro.difficulty - level) * 0.5;
  const experience = Math.round(EXPERIENCE_POINTS * experienceFactor);

  const supported = (distro.use_cases || "").split(",");
  const hit = uses.filter((u) => supported.includes(u));
  const miss = uses.filter((u) => !supported.includes(u));
  const needs = Math.round(
    NEEDS_POINTS * (uses.length ? hit.length / uses.length : 1),
  );

  return {
    percent: hardware + experience + needs,
    hardware,
    experience,
    needs,
    hit,
    miss,
    ramOk: ram >= distro.min_ram,
    storageOk: storage >= distro.min_storage,
  };
}

function verdict(percent) {
  if (percent >= 85) return "Excellent match";
  if (percent >= 65) return "Good match";
  if (percent >= 45) return "Possible match";
  return "Poor match";
}

module.exports = {
  HARDWARE_POINTS,
  EXPERIENCE_POINTS,
  NEEDS_POINTS,
  scoreDistro,
  verdict,
};