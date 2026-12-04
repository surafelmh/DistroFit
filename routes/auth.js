const express = require("express");
const path = require("path");
const db = require("../db/pool");
const { DEMO_USERNAMES } = require("../db/demoData");
const { hashPassword } = require("../lib/auth");
const { esc } = require("../lib/format");

const router = express.Router();

router.get("/", (req, res) => {
  res.redirect(req.session.userId ? "/home" : "/login.html");
});

router.post("/signup", async (req, res) => {
  const { fname, lname, userName, password } = req.body;

  try {
    //First non-demo account is an admin
    const [[{ n }]] = await db.query(
      "SELECT COUNT(*) AS n FROM users WHERE username NOT IN (?)",
      [DEMO_USERNAMES],
    );
    await db.query(
      "INSERT INTO users (fname, lname, username, password, role) VALUES (?, ?, ?, ?, ?)",
      [
        fname,
        lname,
        userName,
        hashPassword(password),
        n === 0 ? "admin" : "user",
      ],
    );
    res.redirect("/login.html");
  } catch (err) {
    const message =
      err.code === "ER_DUP_ENTRY"
        ? "That username is already taken."
        : "Registration error: " + err.message;
    res
      .status(400)
      .send(`${esc(message)} <a href='/register.html'>Try again</a>`);
  }
});

router.post("/login", async (req, res) => {
  const [rows] = await db.query(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    [req.body.username, hashPassword(req.body.password || "")],
  );

  if (!rows.length) {
    return res
      .status(401)
      .send(
        "Invalid username or password. <a href='/login.html'>Try again</a>",
      );
  }

  const user = rows[0];
  Object.assign(req.session, {
    userId: user.id,
    username: user.username,
    fname: user.fname,
    role: user.role,
    accent: user.accent,
  });
  res.redirect("/home");
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.sendFile(path.join(__dirname, "..", "public", "logout.html"));
  });
});

module.exports = router;