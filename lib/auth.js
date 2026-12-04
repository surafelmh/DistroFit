const crypto = require("crypto");
const db = require("../db/pool");
const { passwordSalt } = require("../config");

function hashPassword(password) {
  return crypto
    .pbkdf2Sync(password, passwordSalt, 1000, 64, "sha512")
    .toString("hex");
}

function requireLogin(req, res, next) {
  if (req.session && req.session.userId) return next();
  res.redirect("/login.html");
}

//Permissions for admins
const canEditFor = (req) => (ownerId) =>
  req.session.role === "admin" || req.session.userId === ownerId;

async function canModify(req, table, id) {
  const [[row]] = await db.query(`SELECT user_id FROM ${table} WHERE id=?`, [
    id,
  ]);
  return Boolean(row) && canEditFor(req)(row.user_id);
}

module.exports = { hashPassword, requireLogin, canEditFor, canModify };