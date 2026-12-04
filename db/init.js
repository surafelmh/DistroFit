const db = require("./pool");
const { STARTER_DISTROS } = require("./starterDistros");
const { DEMO_USERNAMES } = require("./demoData");
const { seedDemo } = require("./seedDemo");

const ERR_DUPLICATE_COLUMN = 1060;

const USER_COLUMNS = [
  "role VARCHAR(10) NOT NULL DEFAULT 'user'",
  "bio TEXT",
  "accent VARCHAR(7) NOT NULL DEFAULT '#88C0D0'",
];

async function createTables() {
  await db.query(`CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fname VARCHAR(50),
    lname VARCHAR(50),
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
  )`);

  //Adds new columns to an existing users table
  for (const column of USER_COLUMNS) {
    try {
      await db.query(`ALTER TABLE users ADD COLUMN ${column}`);
    } catch (err) {
      if (err.errno !== ERR_DUPLICATE_COLUMN) throw err;
    }
  }

  await db.query(`CREATE TABLE IF NOT EXISTS distros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    base VARCHAR(40),
    desktop VARCHAR(60),
    min_ram FLOAT NOT NULL,
    min_storage FLOAT NOT NULL,
    difficulty TINYINT NOT NULL,
    use_cases VARCHAR(200),
    description TEXT,
    user_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);

  await db.query(`CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    distro_id INT NULL,
    kind VARCHAR(12) NOT NULL,
    title VARCHAR(120) NOT NULL,
    body TEXT NOT NULL,
    rating TINYINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);

  await db.query(`CREATE TABLE IF NOT EXISTS replies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
  )`);

  await db.query(`CREATE TABLE IF NOT EXISTS favorites (
    user_id INT NOT NULL,
    distro_id INT NOT NULL,
    PRIMARY KEY (user_id, distro_id)
  )`);
}

//Ensures a demo account does not become admin
async function ensureAdmin() {
  const [admins] = await db.query(
    "SELECT id FROM users WHERE role='admin' LIMIT 1",
  );
  if (admins.length) return;

  await db.query(
    "UPDATE users SET role='admin' WHERE username NOT IN (?) ORDER BY id LIMIT 1",
    [DEMO_USERNAMES],
  );
}

async function seedDistros() {
  const [[{ n }]] = await db.query("SELECT COUNT(*) AS n FROM distros");

  if (n === 0) {
    const rows = STARTER_DISTROS.map((d) => [
      d.name,
      d.base,
      d.desktop,
      d.minRam,
      d.minStorage,
      d.difficulty,
      d.useCases,
      d.description,
    ]);
    await db.query(
      "INSERT INTO distros (name, base, desktop, min_ram, min_storage, difficulty, use_cases, description) VALUES ?",
      [rows],
    );
    return;
  }

  //Refresh initial descriptions without affecting user-added distros
  for (const d of STARTER_DISTROS) {
    await db.query(
      "UPDATE distros SET description=? WHERE name=? AND user_id IS NULL",
      [d.description, d.name],
    );
  }
}

async function initDb() {
  await createTables();
  await ensureAdmin();
  await seedDistros();
  await seedDemo();
}

module.exports = { initDb };