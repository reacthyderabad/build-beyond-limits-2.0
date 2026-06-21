/**
 * Valkey Stats Endpoint – for the real-time dashboard
 *
 * Returns live Valkey memory usage, key counts, and feature usage stats.
 */

const express = require("express");
const router = express.Router();
const { valkey, getStats } = require("../valkey");

router.get("/", async (req, res) => {
  try {
    const info = await valkey.info("stats");
    const memory = await valkey.info("memory");
    const keyspace = await valkey.info("keyspace");

    // Count keys per domain
    const [cartKeys, sessionKeys, productKeys, couponKeys, conversationKeys, trendingKeys, wishlistKeys] = await Promise.all([
      valkey.keys("cart:*").then(k => k.length).catch(() => 0),
      valkey.keys("session:*").then(k => k.length).catch(() => 0),
      valkey.keys("product:*").then(k => k.length).catch(() => 0),
      valkey.keys("coupon:*").then(k => k.length).catch(() => 0),
      valkey.keys("conversation:*").then(k => k.length).catch(() => 0),
      valkey.keys("trending:*").then(k => k.length).catch(() => 0),
      valkey.keys("wishlist:*").then(k => k.length).catch(() => 0),
    ]);

    // Parse memory used
    const memMatch = memory.match(/used_memory_human:(\S+)/);
    const usedMemory = memMatch ? memMatch[1] : "unknown";

    res.json({
      status: "connected",
      usedMemory,
      featureStats: {
        activeCarts: cartKeys,
        activeSessions: sessionKeys,
        cachedProducts: productKeys,
        coupons: couponKeys,
        aiConversations: conversationKeys,
        trendingSets: trendingKeys,
        wishlists: wishlistKeys,
      },
      activeFeatures: [
        { name: "Cart Management", key: "HSET/HGETALL", description: "Valkey Hash", icon: "ShoppingCart", active: cartKeys > 0 },
        { name: "Session Storage", key: "SET session EX 86400", description: "Valkey String + TTL (24h)", icon: "Lock", active: true },
        { name: "Wishlist", key: "HSET/HDEL wishlist", description: "Valkey Hash", icon: "ShoppingCart", active: wishlistKeys > 0 },
        { name: "Product Catalog", key: "JSON.SET/GET", description: "Valkey JSON", icon: "Database", active: productKeys > 0 },
        { name: "Real-time Inventory", key: "JSON.NUMINCRBY + Lua", description: "Valkey JSON + Atomic Lua", icon: "Package", active: productKeys > 0 },
        { name: "AI Conversation Cache", key: "JSON.SET EX 1800", description: "Valkey JSON (30min TTL)", icon: "Robot", active: conversationKeys > 0 },
        { name: "Product Search", key: "FT.SEARCH idx:products", description: "Valkey Search Module", icon: "MagnifyingGlass", active: true },
        { name: "Trending Products", key: "ZINCRBY / ZREVRANGE", description: "Valkey Sorted Set + TTL", icon: "TrendUp", active: trendingKeys > 0 },
      ],
      usageCounters: getStats(),
    });
  } catch (err) {
    res.status(500).json({ error: "stats_error", message: err.message, status: "disconnected" });
  }
});

module.exports = router;
