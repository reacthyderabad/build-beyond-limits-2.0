/**
 * Product Catalog – Valkey JSON + Sorted Sets
 *
 * Primary storage:  JSON.SET {productId} $  →  full product document
 * Category index:   ZADD category_products:{categoryId} {score} {productId}
 * Price index:      ZADD price_index {pricePaise} {productId}
 * Brand index:      SADD brand_products:{brand} {productId}
 *
 * Cache layer: product list is cached for 60s to reduce repeated JSON.GET scans.
 */

const express = require("express");
const router = express.Router();
const { valkey, track } = require("../valkey");

const PRODUCT_CACHE_TTL = 60; // seconds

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

// GET /api/products
router.get("/", async (req, res) => {
  const { category, brand, minPrice, maxPrice, page = 1, limit = 12 } = req.query;

  const cacheKey = `cache:products:${JSON.stringify(req.query)}`;

  // Try cache first
  try {
    const cached = await valkey.get(cacheKey);
    if (cached) {
      track("cacheHits");
      return res.json({ ...JSON.parse(cached), fromCache: true, valkeyOp: "GET (cache hit)", storedIn: "Valkey String cache" });
    }
    track("cacheMisses");
  } catch (_) {}

  try {
    // Scan all product keys (in production use FT.SEARCH index)
    const keys = await valkey.keys("product:*");
    let products = [];

    for (const key of keys) {
      try {
        const raw = await valkey.call("JSON.GET", key);
        if (raw) products.push(JSON.parse(raw));
      } catch (_) {}
    }

    // Apply filters
    if (category) {
      const allowedCategories = await getCategoryAndChildren(valkey, category);
      const allowedSet = new Set(allowedCategories);
      products = products.filter((p) => allowedSet.has(p.categoryId));
    }
    if (brand) products = products.filter((p) => p.brand?.toLowerCase() === brand.toLowerCase());
    if (minPrice) products = products.filter((p) => p.price?.amount >= Number(minPrice));
    if (maxPrice) products = products.filter((p) => p.price?.amount <= Number(maxPrice));

    const total = products.length;
    const offset = (Number(page) - 1) * Number(limit);
    const paginated = products.slice(offset, offset + Number(limit));

    const result = {
      total,
      page: Number(page),
      pageSize: Number(limit),
      products: paginated,
      fromCache: false,
      valkeyOp: "JSON.GET (per product)",
      storedIn: "Valkey JSON documents",
    };

    // Cache the result
    await valkey.setex(cacheKey, PRODUCT_CACHE_TTL, JSON.stringify(result));
    track("cacheHits"); // tracked as future cache

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "products_error", message: err.message });
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  const productId = req.params.id.startsWith("product:") ? req.params.id : `product:${req.params.id}`;

  try {
    const raw = await valkey.call("JSON.GET", productId);
    track("cacheHits");

    if (!raw) return res.status(404).json({ error: "Product not found" });

    const product = JSON.parse(raw);
    res.json({ ...product, valkeyOp: "JSON.GET", storedIn: "Valkey JSON" });
  } catch (err) {
    res.status(500).json({ error: "product_error", message: err.message });
  }
});

// POST /api/products  – create / upsert product
router.post("/", async (req, res) => {
  const product = req.body;
  if (!product.id || !product.name) {
    return res.status(400).json({ error: "id and name required" });
  }

  try {
    await valkey.call("JSON.SET", product.id, "$", JSON.stringify(product));

    // Update category index
    if (product.categoryId) {
      const score = new Date(product.createdAt || Date.now()).getTime();
      await valkey.zadd(`category_products:${product.categoryId}`, score, product.id);
    }

    // Update price index
    if (product.price?.amount) {
      await valkey.zadd("price_index", product.price.amount, product.id);
    }

    // Update brand index
    if (product.brand) {
      await valkey.sadd(`brand_products:${product.brand.toLowerCase()}`, product.id);
    }

    // Add to autocomplete suggestions
    try {
      await valkey.call("FT.SUGADD", "autocomplete", product.name, 100);
    } catch (_) {}

    res.status(201).json({
      success: true,
      id: product.id,
      valkeyOp: "JSON.SET + ZADD + SADD",
      storedIn: "Valkey JSON + Sorted Set + Set",
    });
  } catch (err) {
    res.status(500).json({ error: "product_create_error", message: err.message });
  }
});

// PATCH /api/products/:id  – partial update
router.patch("/:id", async (req, res) => {
  const productId = req.params.id.startsWith("product:") ? req.params.id : `product:${req.params.id}`;
  const updates = req.body;

  try {
    for (const [path, value] of Object.entries(updates)) {
      await valkey.call("JSON.SET", productId, `$.${path}`, JSON.stringify(value));
    }
    track("inventoryOps");
    res.json({ success: true, valkeyOp: "JSON.SET (partial)", storedIn: "Valkey JSON" });
  } catch (err) {
    res.status(500).json({ error: "product_update_error", message: err.message });
  }
});

// GET /api/products/:id/inventory  – real-time stock
router.get("/:id/inventory", async (req, res) => {
  const productId = req.params.id.startsWith("product:") ? req.params.id : `product:${req.params.id}`;

  try {
    const quantityRaw = await valkey.call("JSON.GET", productId, "$.inventory.quantity");
    const reservedRaw = await valkey.call("JSON.GET", productId, "$.inventory.reserved");
    track("inventoryOps");

    const quantity = quantityRaw ? JSON.parse(quantityRaw)[0] : 0;
    const reserved = reservedRaw ? JSON.parse(reservedRaw)[0] : 0;
    const available = quantity - reserved;

    res.json({
      productId,
      quantity,
      reserved,
      available,
      inStock: available > 0,
      valkeyOp: "JSON.GET ($.inventory.quantity)",
      storedIn: "Valkey JSON",
    });
  } catch (err) {
    res.status(500).json({ error: "inventory_error", message: err.message });
  }
});

// GET /api/categories
router.get("/categories/all", async (req, res) => {
  try {
    const keys = await valkey.keys("category:*");
    const categories = [];
    for (const key of keys) {
      try {
        const raw = await valkey.call("JSON.GET", key);
        if (raw) categories.push(JSON.parse(raw));
      } catch (_) {}
    }
    res.json({ categories, valkeyOp: "JSON.GET (categories)", storedIn: "Valkey JSON" });
  } catch (err) {
    res.status(500).json({ error: "categories_error", message: err.message });
  }
});

module.exports = router;
