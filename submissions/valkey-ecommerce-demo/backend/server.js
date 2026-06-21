require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { valkey } = require("./src/valkey");
const { createSearchIndex } = require("./src/routes/search");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true }));
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/api/auth",      require("./src/routes/auth"));
app.use("/api/cart",      require("./src/routes/cart"));
app.use("/api/products",  require("./src/routes/products"));
app.use("/api/inventory", require("./src/routes/inventory"));
app.use("/api/search",    require("./src/routes/search").router);
app.use("/api/ai",        require("./src/routes/ai"));
app.use("/api/wishlist",    require("./src/routes/wishlist"));
app.use("/api/valkey-stats", require("./src/routes/stats"));
app.use("/api/comparison", require("./src/routes/comparison"));
app.use("/api/analytics",  require("./src/routes/analytics"));
app.use("/api/admin",      require("./src/routes/admin"));
app.use("/api/ads",        require("./src/routes/ads"));

// Health
app.get("/health", (_req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

async function start() {
  await valkey.connect();
  // Initialize Valkey Search index
  await createSearchIndex();
  app.listen(PORT, () => {
    console.log(`\n[Server] Valkey E-Commerce Backend running on http://localhost:${PORT}`);
    console.log("[Server] Valkey URL:", process.env.VALKEY_URL || "redis://localhost:6379");
    console.log("[Server] Breeth AI: connected");
    console.log("\n[Valkey Features Active]");
    console.log("  • Cart Management    → HSET/HGETALL (Valkey Hash)");
    console.log("  • Session Storage    → SET/GET EX 86400 (Valkey String)");
    console.log("  • Product Catalog    → JSON.SET/GET (Valkey JSON)");
    console.log("  • Product Cache      → GET/SETEX (Valkey String cache)");
    console.log("  • Real-time Inventory→ JSON.NUMINCRBY + Lua (atomic)");
    console.log("  • Full-Text Search   → FT.SEARCH (Valkey Search Module)");
    console.log("  • AI Conv. Cache     → JSON.SET EX 1800 (Valkey JSON)");
    console.log("  • Trending Products  → ZINCRBY/ZREVRANGE (Valkey Sorted Set)");
    console.log("  • User Affinity      → ZINCRBY (Valkey Sorted Set)");
    console.log("  • Rate Limiting      → INCR/EXPIRE (Valkey String counter)\n");
  });
}

start().catch((err) => {
  console.error("[Server] Fatal error:", err);
  process.exit(1);
});
