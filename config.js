module.exports = {
  port: 3000,
  sessionSecret: process.env.SESSION_SECRET || "distrofit_secret_key_12345",
  passwordSalt: "distrofit_salt",
  db: {
    host: "localhost",
    user: "distro_user",
    password: process.env.DBPASS || "password123",
    database: "distrofit_db",
    port: 3306,
  },
};