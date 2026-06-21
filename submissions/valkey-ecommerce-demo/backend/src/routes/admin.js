/**
 * Admin routes – protected by X-Admin-Token header or admin session
 *
 * Middleware: X-Admin-Token: admin-valkey-demo  OR  session token with role="admin"
 *
 * Valkey commands:
 *   KEYS user:*           – list all users
 *   JSON.GET {userId}     – fetch user profiles
 *   JSON.SET $.inventory  – update inventory levels
 *   KEYS cart:*           – list all carts (order snapshots)
 *   HGETALL cart:*        – fetch cart contents
 *   DEL user:* keys       – delete user data
 *   JSON.SET new product  – add product
 *   FT.SUGADD             – add product to autocomplete
 *   INFO / DBSIZE         – system stats
 */

const express = require("express");
const router = express.Router();
const { valkey, getStats } = require("../valkey");
const { v7: uuidv7 } = require("uuid");

const ADMIN_TOKEN = "admin-valkey-demo";

// Middleware: check X-Admin-Token header or session with role="admin"
async function requireAdmin(req, res, next) {
  const headerToken = req.headers["x-admin-token"];
  if (headerToken === ADMIN_TOKEN) return next();

  // Check session token
  const bearerToken = req.headers.authorization?.replace("Bearer ", "");
  if (bearerToken) {
    try {
      const userId = await valkey.get(`session:${bearerToken}`);
      if (userId) {
        const raw = await valkey.call("JSON.GET", userId);
        if (raw) {
          const user = JSON.parse(raw);
          if (user.role === "admin" || user.role === "manager") {
            req.adminUser = user;
            return next();
          }
        }
      }
    } catch (_) {}
  }

  res.status(401).json({
    error: "unauthorized",
    message: "Admin access required. Provide X-Admin-Token: admin-valkey-demo header or an admin session token.",
  });
}

router.use(requireAdmin);

// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const userKeys = await valkey.keys("user:*");
    const users = [];

    for (const uk of userKeys) {
      try {
        const raw = await valkey.call("JSON.GET", uk);
        if (raw) {
          const user = JSON.parse(raw);
          const { passwordHash, ...safeUser } = user;
          users.push(safeUser);
        }
      } catch (_) {}
    }

    res.json({
      count: users.length,
      users,
      valkeyOp: `KEYS user:* → JSON.GET each (${userKeys.length} users)`,
      storedIn: "Valkey JSON (user profiles)",
    });
  } catch (err) {
    res.status(500).json({ error: "admin_users_error", message: err.message });
  }
});

// GET /api/admin/inventory
router.get("/inventory", async (req, res) => {
  try {
    const productKeys = await valkey.keys("product:*");
    const products = [];
    const lowStockAlerts = [];

    for (const pk of productKeys) {
      try {
        const raw = await valkey.call("JSON.GET", pk);
        if (raw) {
          const product = JSON.parse(raw);
          const inv = product.inventory || {};
          const available = (inv.quantity || 0) - (inv.reserved || 0);

          const entry = {
            productId: pk,
            name: product.name,
            brand: product.brand,
            sku: product.sku,
            categoryId: product.categoryId,
            price: product.price,
            inventory: inv,
            available,
            status: product.status,
          };
          products.push(entry);

          if (available < 10) {
            lowStockAlerts.push({
              ...entry,
              alertLevel: available <= 0 ? "out_of_stock" : available < 5 ? "critical" : "low",
            });
          }
        }
      } catch (_) {}
    }

    res.json({
      totalProducts: products.length,
      lowStockCount: lowStockAlerts.length,
      lowStockAlerts,
      products,
      valkeyOp: `KEYS product:* → JSON.GET each (${productKeys.length} products)`,
      storedIn: "Valkey JSON (product documents)",
    });
  } catch (err) {
    res.status(500).json({ error: "admin_inventory_error", message: err.message });
  }
});

// PATCH /api/admin/inventory/:productId
router.patch("/inventory/:productId", async (req, res) => {
  const { productId } = req.params;
  const { quantity, reserved } = req.body;

  if (quantity === undefined && reserved === undefined) {
    return res.status(400).json({ error: "quantity or reserved is required" });
  }

  const key = `product:${productId}`;
  try {
    const exists = await valkey.call("JSON.GET", key);
    if (!exists) return res.status(404).json({ error: "Product not found" });

    const valkeyOps = [];

    if (quantity !== undefined) {
      await valkey.call("JSON.SET", key, "$.inventory.quantity", JSON.stringify(Number(quantity)));
      valkeyOps.push(`JSON.SET ${key} $.inventory.quantity ${quantity}`);
    }

    if (reserved !== undefined) {
      await valkey.call("JSON.SET", key, "$.inventory.reserved", JSON.stringify(Number(reserved)));
      valkeyOps.push(`JSON.SET ${key} $.inventory.reserved ${reserved}`);
    }

    // Update updatedAt
    await valkey.call("JSON.SET", key, "$.updatedAt", JSON.stringify(new Date().toISOString()));
    valkeyOps.push(`JSON.SET ${key} $.updatedAt`);

    const updatedRaw = await valkey.call("JSON.GET", key);
    const updated = JSON.parse(updatedRaw);

    res.json({
      success: true,
      productId: key,
      inventory: updated.inventory,
      available: updated.inventory.quantity - (updated.inventory.reserved || 0),
      valkeyOp: valkeyOps.join(" → "),
      storedIn: "Valkey JSON (product document)",
    });
  } catch (err) {
    res.status(500).json({ error: "admin_inventory_update_error", message: err.message });
  }
});

// GET /api/admin/orders — treat carts as order snapshots
router.get("/orders", async (req, res) => {
  try {
    const cartKeys = await valkey.keys("cart:*");
    const orders = [];

    for (const ck of cartKeys) {
      try {
        const cartData = await valkey.hgetall(ck);
        if (cartData && Object.keys(cartData).length > 0) {
          const items = [];
          let orderTotal = 0;

          for (const [productId, val] of Object.entries(cartData)) {
            try {
              const item = JSON.parse(val);
              items.push({ productId, ...item });
              if (item.price && item.quantity) {
                orderTotal += item.price * item.quantity;
              }
            } catch (_) {}
          }

          orders.push({
            cartKey: ck,
            userId: ck.replace("cart:", ""),
            itemCount: items.length,
            items,
            estimatedTotal: orderTotal,
            currency: "INR",
            status: "active_cart",
          });
        }
      } catch (_) {}
    }

    res.json({
      totalOrders: orders.length,
      orders,
      valkeyOp: `KEYS cart:* → HGETALL each (${cartKeys.length} carts)`,
      storedIn: "Valkey Hash (cart snapshots)",
    });
  } catch (err) {
    res.status(500).json({ error: "admin_orders_error", message: err.message });
  }
});

// DELETE /api/admin/users/:userId
router.delete("/users/:userId", async (req, res) => {
  const { userId } = req.params;
  const userKey = userId.startsWith("user:") ? userId : `user:${userId}`;

  try {
    // Get user details first to also delete email index
    const raw = await valkey.call("JSON.GET", userKey);
    if (!raw) return res.status(404).json({ error: "User not found" });

    const user = JSON.parse(raw);
    const deletedKeys = [];

    // Delete user JSON
    await valkey.del(userKey);
    deletedKeys.push(userKey);

    // Delete email index
    if (user.email) {
      await valkey.del(`email:${user.email}`);
      deletedKeys.push(`email:${user.email}`);
    }

    // Delete session keys (scan for sessions belonging to this user)
    try {
      const sessionKeys = await valkey.keys("session:*");
      for (const sk of sessionKeys) {
        const sessionUserId = await valkey.get(sk);
        if (sessionUserId === userKey) {
          await valkey.del(sk);
          deletedKeys.push(sk);
        }
      }
    } catch (_) {}

    // Delete cart
    try {
      await valkey.del(`cart:${userKey}`);
      deletedKeys.push(`cart:${userKey}`);
    } catch (_) {}

    // Delete wishlist
    try {
      await valkey.del(`wishlist:${userKey}`);
      deletedKeys.push(`wishlist:${userKey}`);
    } catch (_) {}

    // Delete comparison set
    try {
      await valkey.del(`compare:${userKey}`);
      deletedKeys.push(`compare:${userKey}`);
    } catch (_) {}

    res.json({
      success: true,
      deletedUserId: userKey,
      deletedKeys,
      valkeyOp: `DEL ${deletedKeys.join(", DEL ")}`,
      storedIn: "Valkey JSON, String, Hash, Set",
    });
  } catch (err) {
    res.status(500).json({ error: "admin_delete_user_error", message: err.message });
  }
});

// POST /api/admin/products
router.post("/products", async (req, res) => {
  const { name, sku, description, shortDescription, categoryId, vendorId, brand, price, images, attributes, tags, inventory, status } = req.body;

  if (!name || !price || !categoryId) {
    return res.status(400).json({ error: "name, price, and categoryId are required" });
  }

  try {
    const productId = `product:${uuidv7()}`;
    const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const now = new Date().toISOString();

    const product = {
      id: productId,
      sku: sku || `PROD-${Date.now()}`,
      name,
      slug,
      description: description || "",
      shortDescription: shortDescription || "",
      categoryId,
      vendorId: vendorId || "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
      brand: brand || "",
      price: typeof price === "object" ? price : { amount: price, currency: "INR" },
      images: images || [{ url: "/assets/images/thumbs/product-img1.png", alt: name, isPrimary: true }],
      attributes: attributes || {},
      tags: tags || [],
      inventory: inventory || { quantity: 0, reserved: 0, warehouse: "HYD-WH-01" },
      ratings: { average: 0, count: 0 },
      status: status || "active",
      createdAt: now,
      updatedAt: now,
    };

    // Store product in Valkey JSON
    await valkey.call("JSON.SET", productId, "$", JSON.stringify(product));

    // Add to category index
    if (categoryId) {
      await valkey.zadd(`category_products:${categoryId}`, Date.now(), productId);
    }

    // Add to price index
    if (product.price?.amount) {
      await valkey.zadd("price_index", product.price.amount, productId);
    }

    // Add to brand index
    if (brand) {
      await valkey.sadd(`brand_products:${brand.toLowerCase()}`, productId);
    }

    // Add to autocomplete
    try {
      await valkey.call("FT.SUGADD", "autocomplete", name, 100);
    } catch (_) {}

    res.status(201).json({
      success: true,
      product,
      valkeyOp: `JSON.SET ${productId} → ZADD category_products → ZADD price_index → SADD brand_products → FT.SUGADD autocomplete`,
      storedIn: "Valkey JSON + Sorted Set + Set + Suggestion Index",
    });
  } catch (err) {
    res.status(500).json({ error: "admin_create_product_error", message: err.message });
  }
});

// GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const valkeyOps = [];

    // Key counts
    const [productKeys, userKeys, categoryKeys, sessionKeys, cartKeys, wishlistKeys, compareKeys, couponKeys] = await Promise.all([
      valkey.keys("product:*"),
      valkey.keys("user:*"),
      valkey.keys("category:*"),
      valkey.keys("session:*"),
      valkey.keys("cart:*"),
      valkey.keys("wishlist:*"),
      valkey.keys("compare:*"),
      valkey.keys("coupon:*"),
    ]);
    valkeyOps.push("KEYS product:*, user:*, category:*, session:*, cart:*, wishlist:*, compare:*, coupon:*");

    // DB size
    let dbSize = 0;
    try {
      dbSize = await valkey.dbsize();
      valkeyOps.push("DBSIZE");
    } catch (_) {}

    // Memory info
    let memoryInfo = {};
    try {
      const info = await valkey.info("memory");
      valkeyOps.push("INFO memory");
      const lines = info.split("\r\n");
      for (const line of lines) {
        if (line.startsWith("used_memory_human:")) memoryInfo.usedMemory = line.split(":")[1].trim();
        if (line.startsWith("used_memory_peak_human:")) memoryInfo.peakMemory = line.split(":")[1].trim();
        if (line.startsWith("mem_fragmentation_ratio:")) memoryInfo.fragmentationRatio = line.split(":")[1].trim();
      }
    } catch (e) {
      valkeyOps.push("INFO memory (error: " + e.message + ")");
    }

    // Feature usage stats
    const featureUsage = getStats();
    valkeyOps.push("getStats() from valkey.js usage counters");

    // Trending set sizes
    let trendingCount = 0;
    try {
      trendingCount = await valkey.zcard("trending:global:24h");
      valkeyOps.push("ZCARD trending:global:24h");
    } catch (_) {}

    res.json({
      timestamp: new Date().toISOString(),
      keyCounts: {
        products: productKeys.length,
        users: userKeys.length,
        categories: categoryKeys.length,
        sessions: sessionKeys.length,
        carts: cartKeys.length,
        wishlists: wishlistKeys.length,
        comparisons: compareKeys.length,
        coupons: couponKeys.length,
        total: dbSize,
      },
      memory: memoryInfo,
      featureUsage,
      trending: {
        productsInTrendingSet: trendingCount,
      },
      valkeyOps,
      storedIn: "Valkey JSON, String, Hash, Set, Sorted Set",
    });
  } catch (err) {
    res.status(500).json({ error: "admin_stats_error", message: err.message });
  }
});

// POST /api/admin/reseed
router.post("/reseed", async (req, res) => {
  const { fork } = require("child_process");
  const path = require("path");
  try {
    const seedPath = path.join(__dirname, "../seed.js");
    const child = fork(seedPath);

    child.on("close", (code) => {
      if (code === 0) {
        res.json({ status: "success", message: "Database reseeded successfully." });
      } else {
        res.status(500).json({ error: "seed_error", message: `Seeding process exited with code ${code}` });
      }
    });
  } catch (err) {
    res.status(500).json({ error: "reseed_failed", message: err.message });
  }
});

module.exports = router;
