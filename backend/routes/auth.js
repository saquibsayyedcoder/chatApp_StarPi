/**
 * Auth Routes
 *
 * POST /api/auth/register  – create a new account
 * POST /api/auth/login     – authenticate and receive JWT
 *
 * In a Strapi project these would be handled by:
 *   strapi.plugins["users-permissions"].controllers.auth.register / login
 */

const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { createUser, findUserByUsername } = require("../models");
const { signToken } = require("../middleware/auth");

// ── Register ─────────────────────────────────────────────────────────────────
router.post("/register", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ error: "username and password are required" });

  if (username.trim().length < 3)
    return res.status(400).json({ error: "Username must be at least 3 characters" });

  if (password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });

  try {
    const hashed = await bcrypt.hash(password, 10);
    const user = createUser({ username: username.trim(), password: hashed });
    const token = signToken({ id: user.id, username: user.username });

    return res.status(201).json({
      token,
      user: { id: user.id, username: user.username },
    });
  } catch (err) {
    if (err.message === "Username already taken")
      return res.status(409).json({ error: err.message });
    console.error("Register error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ── Login ─────────────────────────────────────────────────────────────────────
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ error: "username and password are required" });

  try {
    const user = findUserByUsername(username.trim());
    if (!user)
      return res.status(401).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ error: "Invalid credentials" });

    const token = signToken({ id: user.id, username: user.username });

    return res.json({
      token,
      user: { id: user.id, username: user.username },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
