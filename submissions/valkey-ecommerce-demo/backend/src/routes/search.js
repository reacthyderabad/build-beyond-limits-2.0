/**
 * Product Search – Valkey Search (FT.SEARCH) + Autocomplete (FT.SUGGET)
 *
 * Index: idx:products  ON JSON PREFIX 1 product:
 * Valkey commands:
 *   FT.CREATE  – create index (on seed)
 *   FT.SEARCH  – full-text search with filters
 *   FT.SUGADD  – add autocomplete suggestions
 *   FT.SUGGET  – get autocomplete suggestions
 *   FT.AGGREGATE – faceted aggregation
 */

const express = require("express");
const router = express.Router();
const { valkey, track } = require("../valkey");

const INDEX_NAME = "idx:products";

// Initialize search index (called on server start)
async function createSearchIndex() {
  try {
    await valkey.call(
      "FT.CREATE", INDEX_NAME,
      "ON", "JSON",
      "PREFIX", "1", "product:",
      "SCHEMA",
      "$.name",            "AS", "name",        "TEXT",    "SORTABLE",
      "$.description",     "AS", "description",  "TEXT",
      "$.brand",           "AS", "brand",         "TEXT",   "SORTABLE",
      "$.categoryId",      "AS", "categoryId",    "TAG",
      "$.price.amount",    "AS", "price",          "NUMERIC", "SORTABLE",
      "$.ratings.average", "AS", "rating",         "NUMERIC", "SORTABLE",
      "$.status",          "AS", "status",         "TAG"
    );
    console.log("[Search] FT.CREATE idx:products – index created");
  } catch (err) {
    if (err.message && err.message.includes("Index already exists")) {
      console.log("[Search] idx:products already exists");
    } else {
      console.error("[Search] FT.CREATE error:", err.message);
    }
  }
}

// Helper to resolve parent categories recursively to get all child category IDs (including the parent category ID itself)
async function getCategoryAndChildren(valkeyClient, categoryId) {
  try {
    const keys = await valkeyClient.keys("category:*");
    const categoryMap = {};
    for (const k of keys) {
      const raw = await valkeyClient.call("JSON.GET", k);
      if (raw) {
        const catObj = JSON.parse(raw);
        categoryMap[catObj.id] = catObj;
      }
    }
    
    const result = new Set([categoryId]);
    const queue = [categoryId];
    while (queue.length > 0) {
      const current = queue.shift();
      for (const id in categoryMap) {
        if (categoryMap[id].parentId === current && !result.has(id)) {
          result.add(id);
          queue.push(id);
        }
      }
    }
    return Array.from(result);
  } catch (err) {
    console.error("[Helper] getCategoryAndChildren error:", err);
    return [categoryId];
  }
}

// GET /api/search?q=&category=&minPrice=&maxPrice=&sort=&page=1
router.get("/", async (req, res) => {
  const { q = "*", category, minPrice, maxPrice, sort = "relevance", page = 1, limit = 12 } = req.query;

  let query = q === "*" || !q ? "*" : q;
  const filters = [];

  if (category) {
    const allowed = await getCategoryAndChildren(valkey, category);
    const tagExpr = allowed.map((c) => c.replace(/:/g, "\\:")).join(" | ");
    filters.push(`@categoryId:{${tagExpr}}`);
  }
  if (minPrice || maxPrice) {
    const min = minPrice || "-inf";
    const max = maxPrice || "+inf";
    filters.push(`@price:[${min} ${max}]`);
  }

  if (filters.length) query = `(${query}) ${filters.join(" ")}`;

  const sortArgs = [];
  if (sort === "price_asc") sortArgs.push("SORTBY", "price", "ASC");
  else if (sort === "price_desc") sortArgs.push("SORTBY", "price", "DESC");
  else if (sort === "rating") sortArgs.push("SORTBY", "rating", "DESC");

  const offset = (Number(page) - 1) * Number(limit);

  try {
    const result = await valkey.call(
      "FT.SEARCH", INDEX_NAME, query,
      ...sortArgs,
      "LIMIT", offset, Number(limit),
      "RETURN", "6", "name", "price", "brand", "categoryId", "rating", "$.images[0].url"
    );
    track("searchOps");

    const total = result[0];
    const products = [];
    for (let i = 1; i < result.length; i += 2) {
      const id = result[i];
      const fields = result[i + 1];
      const obj = { id };
      for (let j = 0; j < fields.length; j += 2) {
        let key = fields[j];
        if (key === "$.images[0].url") key = "image";
        obj[key] = fields[j + 1];
      }
      products.push(obj);
    }

    res.json({
      query: q,
      total,
      page: Number(page),
      pageSize: Number(limit),
      results: products,
      valkeyOp: `FT.SEARCH idx:products "${query}"`,
      storedIn: "Valkey Search Index (JSON documents)",
    });
  } catch (err) {
    // Fallback: scan all products
    console.error("[Search] FT.SEARCH failed, falling back to scan:", err.message);
    try {
      const keys = await valkey.keys("product:*");
      const allProducts = [];
      for (const k of keys) {
        const raw = await valkey.call("JSON.GET", k);
        if (raw) {
          const p = JSON.parse(raw);
          if (!q || q === "*" || p.name?.toLowerCase().includes(q.toLowerCase())) {
            allProducts.push({ id: k, name: p.name, price: p.price?.amount, brand: p.brand });
          }
        }
      }
      res.json({ query: q, total: allProducts.length, results: allProducts, fallback: true });
    } catch (e2) {
      res.status(500).json({ error: "search_error", message: err.message });
    }
  }
});

// GET /api/search/suggest?q=
router.get("/suggest", async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ suggestions: [] });

  try {
    const result = await valkey.call("FT.SUGGET", "autocomplete", q, "FUZZY", "MAX", "8");
    track("searchOps");
    res.json({
      query: q,
      suggestions: result || [],
      valkeyOp: "FT.SUGGET autocomplete FUZZY",
      storedIn: "Valkey Suggestion Index",
    });
  } catch (err) {
    res.json({ query: q, suggestions: [], error: err.message });
  }
});

// GET /api/search/facets?q=
router.get("/facets", async (req, res) => {
  const { q = "*" } = req.query;

  try {
    const brandFacets = await valkey.call(
      "FT.AGGREGATE", INDEX_NAME, q,
      "GROUPBY", "1", "@brand",
      "REDUCE", "COUNT", "0", "AS", "count",
      "SORTBY", "2", "@count", "DESC",
      "LIMIT", "0", "10"
    );
    track("searchOps");

    const brands = [];
    for (let i = 1; i < brandFacets.length; i++) {
      const row = brandFacets[i];
      brands.push({ name: row[1], count: Number(row[3]) });
    }

    res.json({
      query: q,
      facets: { brands },
      valkeyOp: "FT.AGGREGATE GROUPBY @brand",
      storedIn: "Valkey Search Index",
    });
  } catch (err) {
    res.json({ query: q, facets: { brands: [] }, error: err.message });
  }
});

// GET /api/search/agentic?q=&userId=
router.get("/agentic", async (req, res) => {
  const { q = "", userId } = req.query;
  if (!q) return res.status(400).json({ error: "q (search query) is required" });

  const valkeyOps = [];

  try {
    // Step 1: Run FT.SEARCH for the query
    let products = [];
    let searchTotal = 0;
    try {
      const searchResult = await valkey.call(
        "FT.SEARCH", INDEX_NAME, q,
        "LIMIT", "0", "5",
        "RETURN", "5", "name", "price", "brand", "categoryId", "$.images[0].url"
      );
      track("searchOps");
      valkeyOps.push(`FT.SEARCH idx:products "${q}" LIMIT 0 5`);

      searchTotal = searchResult[0];
      for (let i = 1; i < searchResult.length; i += 2) {
        const pid = searchResult[i];
        const fields = searchResult[i + 1];
        const obj = { id: pid };
        for (let j = 0; j < fields.length; j += 2) {
          let key = fields[j];
          if (key === "$.images[0].url") key = "image";
          obj[key] = fields[j + 1];
        }
        products.push(obj);
      }
    } catch (e) {
      valkeyOps.push(`FT.SEARCH (error: ${e.message}) — falling back to scan`);
      try {
        const keys = await valkey.keys("product:*");
        for (const k of keys.slice(0, 5)) {
          const raw = await valkey.call("JSON.GET", k);
          if (raw) {
            const p = JSON.parse(raw);
            if (p.name?.toLowerCase().includes(q.toLowerCase())) {
              products.push({ id: k, name: p.name, price: p.price?.amount, brand: p.brand });
            }
          }
        }
      } catch (_) {}
    }

    // Step 2: Get user affinities from Valkey
    let userAffinities = [];
    if (userId) {
      try {
        const affinityKey = `user_affinity:${userId}`;
        const affinityRaw = await valkey.zrevrange(affinityKey, 0, 4, "WITHSCORES");
        valkeyOps.push(`ZREVRANGE ${affinityKey} 0 4 WITHSCORES`);

        for (let i = 0; i < affinityRaw.length; i += 2) {
          const catId = affinityRaw[i];
          const score = parseFloat(affinityRaw[i + 1]);
          // Try to get category name
          let catName = catId;
          try {
            const catRaw = await valkey.call("JSON.GET", catId, "$.name");
            if (catRaw) {
              const parsed = JSON.parse(catRaw);
              catName = Array.isArray(parsed) ? parsed[0] : parsed;
            }
          } catch (_) {}
          userAffinities.push({ categoryId: catId, name: catName, score });
        }
      } catch (e) {
        valkeyOps.push(`ZREVRANGE user_affinity (error: ${e.message})`);
      }
    }

    // Step 3: Build AI prompt and call Breeth API
    const productList = products
      .map((p) => `${p.name} (${p.brand || "Unknown Brand"}) - ₹${p.price || "N/A"}`)
      .join(", ");

    const categoryInterests = userAffinities.length > 0
      ? userAffinities.map((a) => a.name).join(", ")
      : "general shopping";

    const aiPrompt = `User searched for '${q}'. Their top interests are ${categoryInterests}. Products found: ${productList || "No exact matches found"}. Give a helpful shopping recommendation in 2-3 sentences.`;

    let aiResponse = null;
    let aiError = null;
    try {
      const https = require("https");
      const payload = JSON.stringify({
        query: aiPrompt,
        context: {
          searchQuery: q,
          userInterests: categoryInterests,
          productsFound: products.length,
        },
      });

      aiResponse = await new Promise((resolve, reject) => {
        const options = {
          hostname: "api.thebreeth.com",
          path: "/v1/search",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer ck_live_YhQWb-ZjIQxfs6AzDezC3zaPMPw4xJ8yRDkjIz7d16A",
            "Content-Length": Buffer.byteLength(payload),
          },
        };

        const request = https.request(options, (resp) => {
          let data = "";
          resp.on("data", (chunk) => { data += chunk; });
          resp.on("end", () => {
            try {
              const parsed = JSON.parse(data);
              resolve(parsed.response || parsed.text || parsed.answer || parsed.message || JSON.stringify(parsed));
            } catch (_) {
              resolve(data);
            }
          });
        });

        request.on("error", reject);
        request.setTimeout(5000, () => {
          request.destroy();
          reject(new Error("Breeth API timeout"));
        });
        request.write(payload);
        request.end();
      });

      valkeyOps.push("POST https://api.thebreeth.com/v1/search (Breeth AI)");
    } catch (e) {
      aiError = e.message;
      // Generate a helpful fallback response
      if (products.length > 0) {
        aiResponse = `Based on your search for "${q}", we found ${products.length} relevant product${products.length > 1 ? "s" : ""}. ${products[0]?.name} looks like a great option${products[0]?.price ? ` at ₹${products[0].price}` : ""}. ${userAffinities.length > 0 ? `Given your interest in ${userAffinities[0]?.name}, you might want to explore more in that category.` : "Browse our full catalog for more options."}`;
      } else {
        aiResponse = `We couldn't find exact matches for "${q}", but we have a wide range of products available. Try browsing by category or use filters to narrow your search. Our top categories include Electronics, Fashion, and Home Appliances.`;
      }
      valkeyOps.push(`Breeth AI (error: ${aiError}) — using fallback response`);
    }

    res.json({
      query: q,
      userId: userId || "guest",
      searchTotal,
      products,
      aiResponse,
      userAffinities,
      valkeyOps,
      storedIn: "Valkey Search Index (FT.SEARCH) + Valkey Sorted Set (user_affinity)",
      ...(aiError ? { aiNote: "AI API unavailable, showing generated recommendation" } : {}),
    });
  } catch (err) {
    res.status(500).json({ error: "agentic_search_error", message: err.message });
  }
});

module.exports = { router, createSearchIndex };
