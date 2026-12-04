const db = require("./pool");
const { hashPassword } = require("../lib/auth");
const { DEMO } = require("./demoData");

const DEMO_PASSWORD = "demo1234";

//Prevents duplicate demo data
async function seedDemo() {
  const [distros] = await db.query("SELECT id, name FROM distros");
  const distroIds = Object.fromEntries(distros.map((d) => [d.name, d.id]));

  for (const user of DEMO) {
    const [result] = await db.query(
      "INSERT IGNORE INTO users (fname, lname, username, password, role, bio, accent) VALUES (?,?,?,?,?,?,?)",
      [
        user.fname,
        user.lname,
        user.username,
        hashPassword(DEMO_PASSWORD),
        "user",
        user.bio,
        user.accent,
      ],
    );
    if (!result.affectedRows) continue;

    const userId = result.insertId;

    for (const name of user.favorites) {
      if (distroIds[name]) {
        await db.query("INSERT IGNORE INTO favorites VALUES (?,?)", [
          userId,
          distroIds[name],
        ]);
      }
    }

    for (const post of user.posts) {
      await db.query(
        "INSERT INTO posts (user_id, distro_id, kind, title, body, rating, created_at) VALUES (?,?,?,?,?,?, DATE_SUB(NOW(), INTERVAL ? HOUR))",
        [
          userId,
          post.distro ? distroIds[post.distro] || null : null,
          post.kind,
          post.title,
          post.body,
          post.rating || null,
          post.hours,
        ],
      );
    }
  }
}

module.exports = { seedDemo };