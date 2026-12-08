require("dotenv").config();
const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const pool = require("./db");
const config = require("./config");
const authRoutes = require("./routes/auth");
const { router: plansRoutes } = require("./routes/plans");
const serversRoutes = require("./routes/servers");

const app = express();
if (config.isProduction) app.set("trust proxy", 1);

app.use(helmet());
app.use(express.json({ limit: "32kb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));

app.use(session({
  name: "subs.sid",
  store: new PgSession({
    pool,
    tableName: "user_sessions",
    createTableIfMissing: true
  }),
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "SUBS HOST API", version: "0.2.0" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }), authRoutes);
app.use("/api/plans", plansRoutes);
app.use("/api/servers", serversRoutes);

app.use((req, res) => res.status(404).json({ error: "NOT_FOUND" }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
});

pool.query("SELECT 1")
  .then(() => app.listen(config.port, "0.0.0.0", () => {
    console.log(`SUBS HOST API listening on port ${config.port}`);
  }))
  .catch((err) => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
