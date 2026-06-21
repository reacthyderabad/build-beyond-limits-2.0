/**
 * Product Comparison – Valkey SET per user
 * key: compare:{userId}  (max 4 items)
 *
 * Valkey commands:
 *   SMEMBERS compare:{userId}   – get all compared product IDs
 *   SCARD compare:{userId}      – check count before adding
 *   SADD compare:{userId} {id}  – add product to compare set
 *   SREM compare:{userId} {id}  – remove product from compare set
 *   DEL  compare:{userId}       – clear compare list
 *   JSON.GET {productId}        – fetch product details
 */

const express = require("express");
const router = express.Router();
const { valkey, track } = require("../valkey");

const MAX_COMPARE = 4;

// GET /api/comparison?userId=
router.get("/", async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId required" });

  const key = `compare:${userId}`;
  try {
    const productIds = await valkey.smembers(key);

    const products = [];
    for (const pid of productIds) {
      try {
        const raw = await valkey.call("JSON.GET", pid);
        if (raw) {
          const product = JSON.parse(raw);
          products.push(product);
        }
      } catch (e) {
        products.push({ id: pid, error: "product_not_found" });
      }
    }

    res.json({
      userId,
      count: products.length,
      maxAllowed: MAX_COMPARE,
      products,
      valkeyOp: `SMEMBERS ${key} → JSON.GET each product`,
      storedIn: "Valkey Set (compare list) + Valkey JSON (products)",
    });
  } catch (err) {
    res.status(500).json({ error: "comparison_fetch_error", message: err.message });
  }
});

// POST /api/comparison/add
router.post("/add", async (req, res) => {
  const { userId, productId } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({ error: "userId and productId required" });
  }

  const key = `compare:${userId}`;
  try {
    // Check current count
    const currentCount = await valkey.scard(key);
    if (currentCount >= MAX_COMPARE) {
      return res.status(400).json({
        error: "comparison_limit_reached",
        message: `Maximum ${MAX_COMPARE} products can be compared at once`,
        currentCount,
        maxAllowed: MAX_COMPARE,
        valkeyOp: `SCARD ${key}`,
        storedIn: "Valkey Set",
      });
    }

    const added = await valkey.sadd(key, productId);
    await valkey.expire(key, 86400); // 24h TTL

    // Fetch product details to confirm
    let product = null;
    try {
      const raw = await valkey.call("JSON.GET", productId);
      if (raw) product = JSON.parse(raw);
    } catch (_) {}

    res.json({
      success: true,
      added: added === 1,
      alreadyPresent: added === 0,
      userId,
      productId,
      product: product ? { id: product.id, name: product.name, price: product.price, brand: product.brand } : null,
      newCount: await valkey.scard(key),
      maxAllowed: MAX_COMPARE,
      valkeyOp: `SCARD ${key} → SADD ${key} ${productId}`,
      storedIn: "Valkey Set (compare:{userId})",
    });
  } catch (err) {
    res.status(500).json({ error: "comparison_add_error", message: err.message });
  }
});

// DELETE /api/comparison/remove
router.delete("/remove", async (req, res) => {
  const { userId, productId } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({ error: "userId and productId required" });
  }

  const key = `compare:${userId}`;
  try {
    const removed = await valkey.srem(key, productId);

    res.json({
      success: true,
      removed: removed === 1,
      userId,
      productId,
      remainingCount: await valkey.scard(key),
      valkeyOp: `SREM ${key} ${productId}`,
      storedIn: "Valkey Set (compare:{userId})",
    });
  } catch (err) {
    res.status(500).json({ error: "comparison_remove_error", message: err.message });
  }
});

// DELETE /api/comparison  — clear all
router.delete("/", async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId required" });

  const key = `compare:${userId}`;
  try {
    await valkey.del(key);

    res.json({
      success: true,
      userId,
      valkeyOp: `DEL ${key}`,
      storedIn: "Valkey Set (compare:{userId})",
    });
  } catch (err) {
    res.status(500).json({ error: "comparison_clear_error", message: err.message });
  }
});

// POST /api/comparison/ai-compare
router.post("/ai-compare", async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId required" });

  const key = `compare:${userId}`;
  try {
    const productIds = await valkey.smembers(key);
    if (productIds.length < 2) {
      return res.status(400).json({ error: "At least 2 products are required to compare." });
    }

    // Fetch all products from Valkey JSON
    const products = [];
    for (const pid of productIds) {
      try {
        const raw = await valkey.call("JSON.GET", pid);
        if (raw) products.push(JSON.parse(raw));
      } catch (_) {}
    }

    if (products.length < 2) {
      return res.status(400).json({ error: "Could not load product details from Valkey." });
    }

    // ── Try Breeth AI ─────────────────────────────────────────────────────────
    let comparison = null;
    let poweredBy = "Smart Analysis Engine (Valkey data)";
    let aiNote = null;

    try {
      const https = require("https");

      const productDescriptions = products
        .map(p => [
          `Name: ${p.name}`,
          `Brand: ${p.brand || "Unknown"}`,
          `Price: ₹${(p.price?.amount || p.price || 0).toLocaleString("en-IN")}`,
          `Rating: ${p.ratings?.average || 4.5} stars (${p.ratings?.count || 0} reviews)`,
          `Category: ${p.categoryId || "General"}`,
          `Description: ${p.shortDescription || p.description || "N/A"}`,
        ].join(", "))
        .join("\n\n");

      const prompt =
        `You are an expert shopping assistant. Compare the following products side-by-side. ` +
        `Highlight key differences in price, features, value, and recommend which to buy under different circumstances. ` +
        `Give a clear, structured response in 3-4 short paragraphs.\n\nProducts:\n${productDescriptions}`;

      const payload = JSON.stringify({
        query: prompt,
        context: { action: "product_comparison", productCount: products.length, userId },
      });

      const breethResponse = await new Promise((resolve, reject) => {
        const options = {
          hostname: "api.thebreeth.com",
          path: "/v1/search",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.BREETH_API_KEY || "ck_live_YhQWb-ZjIQxfs6AzDezC3zaPMPw4xJ8yRDkjIz7d16A"}`,
            "Content-Length": Buffer.byteLength(payload),
          },
        };

        const request = https.request(options, (resp) => {
          // Reject immediately on HTTP 4xx/5xx
          if (resp.statusCode >= 400) {
            request.destroy();
            return reject(new Error(`Breeth API HTTP ${resp.statusCode}`));
          }
          let data = "";
          resp.on("data", (chunk) => { data += chunk; });
          resp.on("end", () => {
            // Reject if the body is an HTML page (e.g. gateway error)
            if (data.trim().startsWith("<")) {
              return reject(new Error("Breeth returned HTML (gateway error)"));
            }
            try {
              const parsed = JSON.parse(data);
              const text = parsed.response || parsed.text || parsed.answer || parsed.message;
              if (!text) return reject(new Error("Breeth returned empty body"));
              resolve(text);
            } catch (_) {
              reject(new Error("Breeth returned non-JSON body"));
            }
          });
        });

        request.on("error", reject);
        request.setTimeout(8000, () => {
          request.destroy();
          reject(new Error("Breeth AI timeout after 8s"));
        });
        request.write(payload);
        request.end();
      });

      comparison = breethResponse;
      poweredBy = "Breeth AI";

    } catch (e) {
      // ── Rich Smart Fallback — fully derived from Valkey product data ──────
      aiNote = `Breeth AI unavailable (${e.message}). Showing data-driven comparison from Valkey.`;
      comparison = buildSmartComparison(products);
    }

    track("aiOps");

    res.json({
      success: true,
      comparison,
      poweredBy,
      valkeyOp: `SMEMBERS ${key} + JSON.GET per product`,
      storedIn: "Valkey Set (compare:{userId}) + Valkey JSON (products)",
      ...(aiNote ? { aiNote } : {}),
    });

  } catch (err) {
    res.status(500).json({ error: "ai_comparison_error", message: err.message });
  }
});

/**
 * Build a rich, structured product comparison from Valkey JSON product data.
 * Returns a markdown-formatted string.
 */
function buildSmartComparison(products) {
  if (!products || products.length < 2) return "Not enough products to compare.";

  const fmt      = (n) => Number(n || 0).toLocaleString("en-IN");
  const prices   = products.map(p => Number(p.price?.amount || p.price || 0));
  const ratings  = products.map(p => Number(p.ratings?.average || 4.0));
  const reviews  = products.map(p => Number(p.ratings?.count || 0));
  const stocks   = products.map(p => {
    const inv = p.inventory;
    return inv ? (Number(inv.quantity) || 0) - (Number(inv.reserved) || 0) : null;
  });

  const cheapestIdx     = prices.indexOf(Math.min(...prices));
  const highestRatedIdx = ratings.indexOf(Math.max(...ratings));
  const mostReviewedIdx = reviews.indexOf(Math.max(...reviews));

  const lines = [];

  // ── Price Comparison ──────────────────────────────────────────────────────
  lines.push("## 💰 Price Comparison\n");
  products.forEach((p, i) => {
    const diff = prices[i] - prices[cheapestIdx];
    const tag  = i === cheapestIdx
      ? " 🏷️ **Best Price**"
      : ` (+₹${fmt(diff)} over cheapest)`;
    lines.push(`- **${p.name}** (${p.brand || "Unknown"}) — ₹${fmt(prices[i])}${tag}`);
  });
  const delta = Math.max(...prices) - Math.min(...prices);
  lines.push(`\n${products[cheapestIdx].name} is the most affordable, ₹${fmt(delta)} cheaper than the priciest option here.\n`);

  // ── Ratings & Reviews ─────────────────────────────────────────────────────
  lines.push("## ⭐ Ratings & Customer Trust\n");
  products.forEach((p, i) => {
    const filled = Math.round(ratings[i]);
    const stars  = "★".repeat(filled) + "☆".repeat(Math.max(0, 5 - filled));
    lines.push(`- **${p.name}** — ${stars} ${ratings[i].toFixed(1)}/5 · ${fmt(reviews[i])} reviews`);
  });
  const ratingNote = mostReviewedIdx !== highestRatedIdx
    ? ` ${products[mostReviewedIdx].name} has the most reviews (${fmt(reviews[mostReviewedIdx])}), indicating broader adoption.`
    : "";
  lines.push(`\n${products[highestRatedIdx].name} leads in customer satisfaction with ${ratings[highestRatedIdx].toFixed(1)}★.${ratingNote}\n`);

  // ── Stock Availability ────────────────────────────────────────────────────
  if (stocks.some(s => s !== null)) {
    lines.push("## 📦 Stock Availability\n");
    products.forEach((p, i) => {
      const s     = stocks[i];
      const level = s === null       ? "ℹ️ Unknown"
        : s <= 0                     ? "❌ Out of Stock"
        : s < 5                      ? `⚠️ Critical — only ${s} left`
        : s < 20                     ? `🟡 Low Stock (${s} units)`
        :                              `✅ In Stock (${s} units)`;
      lines.push(`- **${p.name}** — ${level}`);
    });
    lines.push("");
  }

  // ── Feature Snapshot ──────────────────────────────────────────────────────
  lines.push("## 🔍 Feature Snapshot\n");
  products.forEach((p) => {
    const desc    = p.shortDescription || p.description || "";
    const snippet = desc.length > 150 ? desc.slice(0, 150) + "…" : desc;
    lines.push(`**${p.name}:** ${snippet || "No description available."}\n`);
  });

  // ── Overall Recommendation ────────────────────────────────────────────────
  lines.push("## 🏆 Our Recommendation\n");

  // Score: best price = 3 pts, highest rating = 2 pts, most reviews = 1 pt
  const scores = products.map(() => 0);
  scores[cheapestIdx]     += 3;
  scores[highestRatedIdx] += 2;
  scores[mostReviewedIdx] += 1;
  const winnerIdx = scores.indexOf(Math.max(...scores));
  const winner    = products[winnerIdx];

  lines.push(`🥇 **Top Pick: ${winner.name}** (${winner.brand || "Unknown Brand"})`);

  if (winnerIdx === cheapestIdx && winnerIdx === highestRatedIdx) {
    lines.push(`\nIt offers both the lowest price (₹${fmt(prices[winnerIdx])}) and the highest customer rating (${ratings[winnerIdx].toFixed(1)}★) — a clear best-value choice for most shoppers.`);
  } else if (winnerIdx === cheapestIdx) {
    lines.push(`\nWhile ${products[highestRatedIdx].name} edges ahead on ratings, ${winner.name} wins on affordability at ₹${fmt(prices[winnerIdx])}, making it ideal for budget-conscious buyers.`);
  } else {
    lines.push(`\nAt ₹${fmt(prices[winnerIdx])} with a ${ratings[winnerIdx].toFixed(1)}★ rating, it strikes the best overall balance of quality and value in this comparison.`);
  }

  // Alternative mention
  const alts = products.filter((_, i) => i !== winnerIdx);
  if (alts.length > 0) {
    const alt    = alts[0];
    const altIdx = products.indexOf(alt);
    const reason = altIdx === highestRatedIdx ? "top ratings" : "competitive pricing";
    lines.push(`\n💡 **Alternative:** For ${reason}, consider **${alt.name}** — ${ratings[altIdx].toFixed(1)}★ at ₹${fmt(prices[altIdx])}.`);
  }

  return lines.join("\n");
}

module.exports = router;
