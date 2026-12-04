const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

const toList = (value) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

const formatDate = (date) => new Date(date).toLocaleDateString();

const label = (text) =>
  text.replace(/-/g, " ").replace(/^./, (char) => char.toUpperCase());

const useList = (csv) =>
  label((csv || "").split(",").filter(Boolean).join(", ")) || "Not specified";

const truncate = (text, max = 110) =>
  text && text.length > max ? text.slice(0, max).trim() + "…" : text || "";

module.exports = { esc, toList, formatDate, label, useList, truncate };