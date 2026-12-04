const express = require("express");
const session = require("express-session");
const path = require("path");
const config = require("./config");
const { initDb } = require("./db/init");
const { requireLogin } = require("./lib/auth");
const { esc } = require("./lib/format");

const authRoutes = require("./routes/auth");
const homeRoutes = require("./routes/home");
const themeRoutes = require("./routes/theme");
const distroRoutes = require("./routes/distros");
const postRoutes = require("./routes/posts");
const matchRoutes = require("./routes/match");
const compareRoutes = require("./routes/compare");
const profileRoutes = require("./routes/profile");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {},
  }),
);

app.use(express.static(path.join(__dirname, "public")));
app.use(authRoutes);
app.use(requireLogin);
app.use(homeRoutes);
app.use(themeRoutes);
app.use(distroRoutes);
app.use(postRoutes);
app.use(matchRoutes);
app.use(compareRoutes);
app.use(profileRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Something went wrong: " + esc(err.message));
});

initDb()
  .then(() =>
    app.listen(config.port, () =>
      console.log(`DistroFit running at http://localhost:${config.port}`),
    ),
  )
  .catch((err) => {
    console.error("Couldn't set up MySQL:", err.message);
    process.exit(1);
  });