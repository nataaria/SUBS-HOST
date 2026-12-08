const express = require("express");
const bcrypt = require("bcryptjs");
const { z } = require("zod");
const pool = require("../db");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

const registerSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(72),
  displayName: z.string().trim().min(2).max(40)
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72)
});

router.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT", details: parsed.error.flatten() });

    const email = parsed.data.email.toLowerCase();
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, display_name)
       VALUES ($1, $2, $3)
       RETURNING id, email, display_name, plan_code, created_at`,
      [email, passwordHash, parsed.data.displayName]
    );

    req.session.userId = result.rows[0].id;
    res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    if (err.code === "23505") return res.status(409).json({ error: "EMAIL_ALREADY_REGISTERED" });
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });

    const result = await pool.query(
      "SELECT id, email, display_name, plan_code, password_hash FROM users WHERE email = $1",
      [parsed.data.email.toLowerCase()]
    );
    const user = result.rows[0];
    const valid = user && await bcrypt.compare(parsed.data.password, user.password_hash);
    if (!valid) return res.status(401).json({ error: "INVALID_EMAIL_OR_PASSWORD" });

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = user.id;
      res.json({
        user: {
          id: user.id,
          email: user.email,
          display_name: user.display_name,
          plan_code: user.plan_code
        }
      });
    });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT id, email, display_name, plan_code, created_at FROM users WHERE id = $1",
      [req.session.userId]
    );
    if (!result.rowCount) return res.status(401).json({ error: "ACCOUNT_NOT_FOUND" });
    res.json({ user: result.rows[0] });
  } catch (err) { next(err); }
});

router.post("/logout", (req, res, next) => {
  if (!req.session) return res.json({ ok: true });
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("subs.sid");
    res.json({ ok: true });
  });
});

module.exports = router;
