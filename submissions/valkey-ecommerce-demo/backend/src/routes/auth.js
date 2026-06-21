/**
 * User Authentication – Valkey String (session tokens)
 *
 * Valkey commands used:
 *   JSON.SET  {userId}          – store user profile as JSON document
 *   SET session:{token} {userId} EX 86400  – session with 24h TTL
 *   GET session:{token}         – validate session
 *   EXPIRE session:{token} ...  – refresh TTL on activity
 *   DEL session:{token}         – logout
 *   INCR login_attempts:{email} – rate limiting
 *   EXPIRE login_attempts:{email} 900 – 15 min window
 */

const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { v7: uuidv7 } = require("uuid");
const { valkey, track } = require("../valkey");
const { recordFact } = require("../breeth");

const SESSION_TTL = 86400;    // 24 hours
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW = 900; // 15 min

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { email, password, firstName, lastName } = req.body;
  if (!email || !password) return res.status(400).json({ error: "email and password required" });

  try {
    // Check if email already registered
    const existingId = await valkey.get(`email:${email}`);
    if (existingId) return res.status(409).json({ error: "Email already registered" });

    const userId = `user:${uuidv7()}`;
    const passwordHash = await bcrypt.hash(password, 12);

    const user = {
      id: userId,
      email,
      passwordHash,
      firstName: firstName || "",
      lastName: lastName || "",
      role: "customer",
      createdAt: new Date().toISOString(),
    };

    // Store user JSON in Valkey
    await valkey.call("JSON.SET", userId, "$", JSON.stringify(user));
    // Email → userId index
    await valkey.set(`email:${email}`, userId);
    track("sessionOps");

    // Record user creation in Breeth for memory
    recordFact(userId, "registered", "ecommerce_platform", { email, firstName });

    res.status(201).json({
      success: true,
      userId,
      valkeyOp: "JSON.SET + SET (email index)",
      storedIn: "Valkey JSON",
    });
  } catch (err) {
    res.status(500).json({ error: "register_error", message: err.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "email and password required" });

  try {
    // Rate limiting check
    const attemptsKey = `login_attempts:${email}`;
    const attempts = await valkey.incr(attemptsKey);
    await valkey.expire(attemptsKey, RATE_LIMIT_WINDOW);
    track("sessionOps");

    if (attempts > RATE_LIMIT_MAX) {
      return res.status(429).json({
        error: "rate_limit_exceeded",
        message: "Too many login attempts. Try again in 15 minutes.",
        valkeyOp: "INCR (rate limiting)",
        storedIn: "Valkey String counter",
      });
    }

    const userId = await valkey.get(`email:${email}`);
    if (!userId) return res.status(401).json({ error: "Invalid credentials" });

    const raw = await valkey.call("JSON.GET", userId);
    if (!raw) return res.status(401).json({ error: "User not found" });

    const user = JSON.parse(raw);
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    // Reset rate limit on success
    await valkey.del(attemptsKey);

    // Create session token
    const token = uuidv7();
    await valkey.set(`session:${token}`, userId, "EX", SESSION_TTL);
    track("sessionOps");

    // Update lastLoginAt
    await valkey.call("JSON.SET", userId, "$.lastLoginAt", JSON.stringify(new Date().toISOString()));

    recordFact(userId, "logged_in", "ecommerce_platform", { timestamp: new Date().toISOString() });

    res.json({
      success: true,
      token,
      userId,
      user: { id: userId, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
      valkeyOp: "SET session:{token} {userId} EX 86400",
      storedIn: "Valkey String (session)",
      sessionTTL: `${SESSION_TTL}s (24 hours)`,
    });
  } catch (err) {
    res.status(500).json({ error: "login_error", message: err.message });
  }
});

// GET /api/auth/me
router.get("/me", async (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const userId = await valkey.get(`session:${token}`);
    track("sessionOps");

    if (!userId) return res.status(401).json({ error: "Session expired or invalid" });

    // Refresh TTL
    await valkey.expire(`session:${token}`, SESSION_TTL);

    const raw = await valkey.call("JSON.GET", userId);
    if (!raw) return res.status(404).json({ error: "User not found" });

    const user = JSON.parse(raw);
    const { passwordHash, ...safeUser } = user;

    res.json({
      user: safeUser,
      valkeyOp: "GET session:{token} → JSON.GET {userId}",
      storedIn: "Valkey String session + JSON user profile",
    });
  } catch (err) {
    res.status(500).json({ error: "auth_error", message: err.message });
  }
});

// POST /api/auth/logout
router.post("/logout", async (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(400).json({ error: "No token" });

  try {
    await valkey.del(`session:${token}`);
    track("sessionOps");
    res.json({ success: true, valkeyOp: "DEL session:{token}", storedIn: "Valkey String session" });
  } catch (err) {
    res.status(500).json({ error: "logout_error", message: err.message });
  }
});

// POST /api/auth/refresh
router.post("/refresh", async (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(400).json({ error: "No token" });

  try {
    const exists = await valkey.expire(`session:${token}`, SESSION_TTL);
    track("sessionOps");

    if (!exists) return res.status(401).json({ error: "Session not found" });
    res.json({ success: true, ttl: SESSION_TTL, valkeyOp: "EXPIRE session:{token}", storedIn: "Valkey String session" });
  } catch (err) {
    res.status(500).json({ error: "refresh_error", message: err.message });
  }
});

module.exports = router;
