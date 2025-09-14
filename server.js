const express = require("express");
const path = require("path");
const app = express();
const favicon = require("serve-favicon");
const cookieParser = require("cookie-parser");

const session = require("express-session");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const PORT = 3000;

// --- Данные пользователей (добавлен password) ---
const users = [
  { id: 1, name: "Alice", email: "alice@mail.com", password: "123456" },
  { id: 2, name: "Bob", email: "bob@mail.com", password: "123456" },
];

const articles = [
  { id: 1, title: "Первая статья", content: "содержание первая статьи" },
  { id: 2, title: "Вторая статья", content: "содержание вторая статья" },
];

// --- MIDDLEWARE ---
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

app.use(express.urlencoded({ extended: true }));

// --- Сессия ---
app.use(
  session({
    secret: "secret-key", // лучше вынести в .env
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true },
  })
);

// --- Passport ---
app.use(passport.initialize());
app.use(passport.session());

// --- Локальная стратегия (Passport) ---
passport.use(
  new LocalStrategy(
    { usernameField: "username" },
    (username, password, done) => {
      const user = users.find((u) => u.name === username); // ищем по name
      if (!user)
        return done(null, false, { message: "Нет такого пользователя" });
      if (user.password !== password)
        return done(null, false, { message: "Неверный пароль" });
      return done(null, user);
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  const user = users.find((u) => u.id === id);
  done(null, user);
});

// --- Статика и favicon ---
app.use(express.static(path.join(__dirname, "public")));
app.use(favicon(path.join(__dirname, "public", "favicon.ico")));
app.use(cookieParser());

// --- Шаблоны ---
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug"); // Pug основной
app.engine("ejs", require("ejs").__express); // EJS дополнительный

// ---------- ROUTES ----------

// Главная страница
app.get("/", ensureAuthenticated, (req, res) => {
  const theme = req.cookies.theme || "light";

  res.render("index", { username: req.user.name, theme });
});

// Users (Pug)
app.get("/users", (req, res) => {
  const theme = req.cookies.theme || "light";
  res.render("users/index", { users, theme });
});

app.get("/users/:userId", (req, res) => {
  const theme = req.cookies.theme || "light";
  const user = users.find((u) => u.id === parseInt(req.params.userId));
  if (!user) return res.status(404).send("User not found");
  res.render("users/users", { user, theme });
});

// Articles (EJS)
app.get("/articles", (req, res) => {
  const theme = req.cookies.theme || "light";
  res.render("articles/index.ejs", { articles, theme });
});

app.get("/articles/:articleId", (req, res) => {
  const theme = req.cookies.theme || "light";
  const article = articles.find((a) => a.id === parseInt(req.params.articleId));
  if (!article) return res.status(404).send("Article not found");
  res.render("articles/article.ejs", { article, theme });
});

// --- Логин (Passport) ---
app.get("/login", (req, res) => {
  const theme = req.cookies.theme || "light";
  res.render("login", { theme });
});

// --- Добавлен POST для логина через Passport ---
app.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/profile",
    failureRedirect: "/login",
    failureFlash: false, // можно подключить flash для ошибок
  })
);

// Тема
app.get("/set-theme/:theme", (req, res) => {
  const theme = req.params.theme; // light/dark
  res.cookie("theme", theme, { maxAge: 30 * 24 * 60 * 60 * 1000 }); // 30 дней
  res.redirect(req.get("Referer") || "/");
});

// Профиль
app.get("/profile", ensureAuthenticated, (req, res) => {
  const theme = req.cookies.theme || "light";
  res.render("profile", { username: req.user.name, theme });
});

// Logout
app.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect("/login");
  });
});

// Favicon
app.get("/favicon.ico", (req, res) => res.status(204).end());

// --- Запуск сервера ---
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
