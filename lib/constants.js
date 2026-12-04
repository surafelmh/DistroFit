const DEFAULT_ACCENT = "#88C0D0";

const LEVELS = { 1: "Beginner", 2: "Intermediate", 3: "Advanced" };
const LEVEL_ICONS = { 1: "🌱", 2: "🌿", 3: "🌳" };

const KINDS = {
  discussion: "Discussion",
  review: "Review",
  experience: "Experience log",
};
const KIND_ICONS = { discussion: "💬", review: "⭐", experience: "📓" };

const USES = {
  general: { icon: "💻", sub: "Everyday browsing, office & media" },
  gaming: { icon: "🎮", sub: "Steam, Proton & smooth frame rates" },
  development: { icon: "⌨️", sub: "Coding, tools & containers" },
  creative: { icon: "🎨", sub: "Design, video & music" },
  privacy: { icon: "🔒", sub: "Security & anonymity" },
  server: { icon: "🖥️", sub: "Hosting & self-hosting" },
  "old-hardware": { icon: "🕰️", sub: "Revive an aging machine" },
};
const USE_CASES = Object.keys(USES);

const THEMES = [
  ["Ice", "#88C0D0"],
  ["Ocean", "#5E81AC"],
  ["Electric blue", "#3D8BFF"],
  ["Mint", "#A3BE8C"],
  ["Neon green", "#39D98A"],
  ["Gold", "#EBCB8B"],
  ["Orange", "#FF8A3D"],
  ["Sunset", "#D08770"],
  ["Crimson", "#E63946"],
  ["Hot pink", "#FF5FA2"],
  ["Violet", "#B48EAD"],
  ["Purple", "#8B5CF6"],
];

//Quiz answer choices
const EXPERIENCE_OPTIONS = [
  [1, "New to Linux, coming from Windows or Mac"],
  [2, "Comfortable with settings and the terminal"],
  [3, "I like to build and tweak everything"],
];
const RAM_OPTIONS = [
  [2, "Very light"],
  [4, "Light"],
  [8, "Standard"],
  [16, "Plenty"],
  [32, "Workstation"],
];
const STORAGE_OPTIONS = [
  [64, "Small"],
  [128, "Standard"],
  [256, "Roomy"],
  [512, "Large"],
  [1024, "Huge"],
];

module.exports = {
  DEFAULT_ACCENT,
  LEVELS,
  LEVEL_ICONS,
  KINDS,
  KIND_ICONS,
  USES,
  USE_CASES,
  THEMES,
  EXPERIENCE_OPTIONS,
  RAM_OPTIONS,
  STORAGE_OPTIONS,
};