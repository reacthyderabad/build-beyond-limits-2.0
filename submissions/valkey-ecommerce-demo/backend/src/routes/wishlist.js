/**
 * Wishlist – Valkey Hash (same pattern as cart)
 * key: wishlist:{userId}
 * HSET wishlist:{userId} {productId} {json}
 * HGETALL / HDEL / DEL
 */
const express = require("express");
const router = express.Router();
const { valkey, track } = require("../valkey");

// GET /api/wishlist?userId=
router.get("/", async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId required" });

  const key = `wishlist:${userId}`;
  const raw = await valkey.hgetall(key);
  track("cartOps");

  const items = raw
    ? Object.values(raw).map(v => { try { return JSON.parse(v); } catch { return null; } }).filter(Boolean)
    : [];

  res.json({
    userId,
    items,
    itemCount: items.length,
    valkeyOp: `HGETALL ${key}`,
    storedIn: "Valkey Hash (wishlist)",
  });
});

// POST /api/wishlist/items
router.post("/items", async (req, res) => {
  const { userId, productId, name, price, image } = req.body;
  if (!userId || !productId) return res.status(400).json({ error: "userId and productId required" });

  const key = `wishlist:${userId}`;
  const item = { productId, name, price, image, addedAt: Date.now() };
  await valkey.hset(key, productId, JSON.stringify(item));
  track("cartOps");

  res.json({
    success: true,
    item,
    valkeyOp: `HSET ${key} ${productId}`,
    storedIn: "Valkey Hash (wishlist)",
  });
});

// DELETE /api/wishlist/items/:productId?userId=
router.delete("/items/:productId", async (req, res) => {
  const { userId } = req.query;
  const { productId } = req.params;
  if (!userId) return res.status(400).json({ error: "userId required" });

  const key = `wishlist:${userId}`;
  await valkey.hdel(key, productId);
  track("cartOps");

  res.json({
    success: true,
    valkeyOp: `HDEL ${key} ${productId}`,
    storedIn: "Valkey Hash (wishlist)",
  });
});

// DELETE /api/wishlist?userId= — clear all
router.delete("/", async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId required" });

  const key = `wishlist:${userId}`;
  await valkey.del(key);

  res.json({ success: true, valkeyOp: `DEL ${key}` });
});

module.exports = router;
