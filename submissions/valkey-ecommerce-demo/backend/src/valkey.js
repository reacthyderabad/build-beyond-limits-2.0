const Redis = require("ioredis");

const VALKEY_URL = process.env.VALKEY_URL || "redis://localhost:6379";

const valkey = new Redis(VALKEY_URL, {
  lazyConnect: true,
  retryStrategy: (times) => Math.min(times * 100, 3000),
  maxRetriesPerRequest: 3,
});

valkey.on("connect", () => console.log("[Valkey] Connected to Valkey at", VALKEY_URL));
valkey.on("error", (err) => console.error("[Valkey] Error:", err.message));

// Track which Valkey features are actively being used (for dashboard)
const usageStats = {
  cartOps: 0,
  sessionOps: 0,
  cacheHits: 0,
  cacheMisses: 0,
  inventoryOps: 0,
  searchOps: 0,
  aiOps: 0,
};

function track(feature) {
  if (usageStats[feature] !== undefined) usageStats[feature]++;
}

function getStats() {
  return { ...usageStats };
}

module.exports = { valkey, track, getStats };
