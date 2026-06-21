/**
 * Analytics – aggregates data from Valkey for dashboard metrics
 *
 * Valkey commands:
 *   ZREVRANGE trending:global:24h 0 9 WITHSCORES – trending products
 *   FT.AGGREGATE idx:products – category distribution
 *   KEYS product:* + JSON.GET $.inventory – inventory alerts
 *   KEYS user:*, session:*, cart:*, wishlist:* – user stats
 *   HGETALL cart:* – revenue estimate + cart abandonment
 */

const express = require("express");
const router = express.Router();
const { valkey, getStats } = require("../valkey");

// GET /api/analytics
router.get("/", async (req, res) => {
  try {
    const valkeyOps = [];

    // 1. Trending products
    let trendingProducts = [];
    try {
      const trendingRaw = await valkey.zrevrange("trending:global:24h", 0, 9, "WITHSCORES");
      valkeyOps.push("ZREVRANGE trending:global:24h 0 9 WITHSCORES");

      for (let i = 0; i < trendingRaw.length; i += 2) {
        const pid = trendingRaw[i];
        const score = parseFloat(trendingRaw[i + 1]);
        let name = pid;
        try {
          const raw = await valkey.call("JSON.GET", pid, "$.name");
          if (raw) {
            const parsed = JSON.parse(raw);
            name = Array.isArray(parsed) ? parsed[0] : parsed;
          }
        } catch (_) {}
        trendingProducts.push({ productId: pid, name, score });
      }
    } catch (e) {
      valkeyOps.push("ZREVRANGE trending:global:24h (error: " + e.message + ")");
    }

    // 2. Top categories via FT.AGGREGATE
    let topCategories = [];
    try {
      const catAgg = await valkey.call(
        "FT.AGGREGATE", "idx:products", "*",
        "GROUPBY", "1", "@categoryId",
        "REDUCE", "COUNT", "0", "AS", "count",
        "SORTBY", "2", "@count", "DESC",
        "LIMIT", "0", "5"
      );
      valkeyOps.push("FT.AGGREGATE idx:products GROUPBY @categoryId REDUCE COUNT");

      for (let i = 1; i < catAgg.length; i++) {
        const row = catAgg[i];
        const obj = {};
        for (let j = 0; j < row.length; j += 2) {
          obj[row[j]] = row[j + 1];
        }
        if (obj.categoryId) {
          // Fetch category name
          let catName = obj.categoryId;
          try {
            const catRaw = await valkey.call("JSON.GET", obj.categoryId, "$.name");
            if (catRaw) {
              const parsed = JSON.parse(catRaw);
              catName = Array.isArray(parsed) ? parsed[0] : parsed;
            }
          } catch (_) {}
          topCategories.push({ categoryId: obj.categoryId, name: catName, productCount: Number(obj.count) });
        }
      }
    } catch (e) {
      valkeyOps.push("FT.AGGREGATE (error: " + e.message + ")");
      topCategories = [];
    }

    // 3. Inventory alerts: products where (quantity - reserved) < 10
    let inventoryAlerts = [];
    try {
      const productKeys = await valkey.keys("product:*");
      valkeyOps.push(`KEYS product:* → found ${productKeys.length} products`);

      for (const pk of productKeys) {
        try {
          const invRaw = await valkey.call("JSON.GET", pk, "$.inventory");
          if (invRaw) {
            const invArr = JSON.parse(invRaw);
            const inv = Array.isArray(invArr) ? invArr[0] : invArr;
            if (inv && typeof inv.quantity === "number") {
              const available = inv.quantity - (inv.reserved || 0);
              if (available < 10) {
                let pName = pk;
                try {
                  const nameRaw = await valkey.call("JSON.GET", pk, "$.name");
                  if (nameRaw) {
                    const parsed = JSON.parse(nameRaw);
                    pName = Array.isArray(parsed) ? parsed[0] : parsed;
                  }
                } catch (_) {}
                inventoryAlerts.push({
                  productId: pk,
                  name: pName,
                  quantity: inv.quantity,
                  reserved: inv.reserved || 0,
                  available,
                  warehouse: inv.warehouse || "unknown",
                  alertLevel: available <= 0 ? "out_of_stock" : available < 5 ? "critical" : "low",
                });
              }
            }
          }
        } catch (_) {}
      }
      valkeyOps.push("JSON.GET $.inventory for each product");
    } catch (e) {
      valkeyOps.push("Inventory scan (error: " + e.message + ")");
    }

    // 4. User stats: count keys by type
    let userStats = {};
    try {
      const [userKeys, sessionKeys, cartKeys, wishlistKeys] = await Promise.all([
        valkey.keys("user:*"),
        valkey.keys("session:*"),
        valkey.keys("cart:*"),
        valkey.keys("wishlist:*"),
      ]);
      valkeyOps.push("KEYS user:*, KEYS session:*, KEYS cart:*, KEYS wishlist:*");
      userStats = {
        totalUsers: userKeys.length,
        activeSessions: sessionKeys.length,
        activeCarts: cartKeys.length,
        activeWishlists: wishlistKeys.length,
      };
    } catch (e) {
      valkeyOps.push("User stats KEYS (error: " + e.message + ")");
      userStats = { totalUsers: 0, activeSessions: 0, activeCarts: 0, activeWishlists: 0 };
    }

    // 5. Revenue estimate + cart abandonment
    let revenueEstimate = 0;
    let cartAbandonment = 0;
    let cartsWithItems = 0;
    try {
      const cartKeys = await valkey.keys("cart:*");
      valkeyOps.push("HGETALL each cart:* for revenue estimate");

      for (const cartKey of cartKeys) {
        try {
          const cartData = await valkey.hgetall(cartKey);
          if (cartData && Object.keys(cartData).length > 0) {
            cartsWithItems++;
            for (const val of Object.values(cartData)) {
              try {
                const item = JSON.parse(val);
                if (item.price && item.quantity) {
                  revenueEstimate += item.price * item.quantity;
                }
              } catch (_) {}
            }
          }
        } catch (_) {}
      }
      cartAbandonment = cartsWithItems; // carts with items = potential abandonment
    } catch (e) {
      valkeyOps.push("Cart revenue scan (error: " + e.message + ")");
    }

    // 6. Search terms (mock/tracked data)
    let searchTerms = [];
    try {
      const searchKeys = await valkey.keys("search:term:*");
      if (searchKeys.length > 0) {
        for (const sk of searchKeys.slice(0, 10)) {
          const count = await valkey.get(sk);
          const term = sk.replace("search:term:", "");
          searchTerms.push({ term, count: Number(count) });
        }
        searchTerms.sort((a, b) => b.count - a.count);
        valkeyOps.push("KEYS search:term:* + GET each");
      } else {
        // Demo data when no tracking exists
        searchTerms = [
          { term: "iphone", count: 142, source: "demo" },
          { term: "laptop", count: 98, source: "demo" },
          { term: "headphones", count: 87, source: "demo" },
          { term: "samsung", count: 76, source: "demo" },
          { term: "macbook", count: 65, source: "demo" },
        ];
        valkeyOps.push("KEYS search:term:* (no data — returning demo search terms)");
      }
    } catch (e) {
      valkeyOps.push("Search terms (error: " + e.message + ")");
    }

    // 7. Feature usage from valkey.js getStats()
    const featureUsage = getStats();
    valkeyOps.push("getStats() from valkey.js usage counters");

    res.json({
      timestamp: new Date().toISOString(),
      trendingProducts,
      topCategories,
      inventoryAlerts: {
        count: inventoryAlerts.length,
        items: inventoryAlerts,
      },
      userStats,
      revenueEstimate: {
        amount: revenueEstimate,
        currency: "INR",
        cartsWithItems,
        note: "Sum of all active cart item prices * quantities",
      },
      cartAbandonment: {
        cartsWithItems,
        note: "Carts with items that have not been checked out",
      },
      searchTerms,
      featureUsage,
      valkeyOps,
      storedIn: "Valkey Sorted Set, Search Index, JSON, Hash, String, Set",
    });
  } catch (err) {
    res.status(500).json({ error: "analytics_error", message: err.message });
  }
});

// GET /api/analytics/conversion — funnel data
router.get("/conversion", async (req, res) => {
  try {
    const valkeyOps = [];

    // Views: total trending score = proxy for total views
    let totalViews = 0;
    let uniqueProductViews = 0;
    try {
      const trendingMembers = await valkey.zrevrange("trending:global:24h", 0, -1, "WITHSCORES");
      valkeyOps.push("ZREVRANGE trending:global:24h 0 -1 WITHSCORES");
      uniqueProductViews = trendingMembers.length / 2;
      for (let i = 1; i < trendingMembers.length; i += 2) {
        totalViews += parseFloat(trendingMembers[i]);
      }
    } catch (e) {
      valkeyOps.push("ZREVRANGE (error: " + e.message + ")");
    }

    // Cart adds: count carts with items
    let cartsWithItems = 0;
    let totalCartItems = 0;
    try {
      const cartKeys = await valkey.keys("cart:*");
      valkeyOps.push(`KEYS cart:* → ${cartKeys.length} carts`);
      for (const ck of cartKeys) {
        try {
          const cartData = await valkey.hgetall(ck);
          if (cartData && Object.keys(cartData).length > 0) {
            cartsWithItems++;
            totalCartItems += Object.keys(cartData).length;
          }
        } catch (_) {}
      }
      valkeyOps.push("HGETALL each cart:* for item counts");
    } catch (e) {
      valkeyOps.push("Cart keys (error: " + e.message + ")");
    }

    // Wishlist adds
    let wishlistCount = 0;
    try {
      const wishlistKeys = await valkey.keys("wishlist:*");
      valkeyOps.push(`KEYS wishlist:* → ${wishlistKeys.length} wishlists`);
      for (const wk of wishlistKeys) {
        try {
          const wData = await valkey.hgetall(wk);
          if (wData) wishlistCount += Object.keys(wData).length;
        } catch (_) {}
      }
    } catch (e) {
      valkeyOps.push("Wishlist keys (error: " + e.message + ")");
    }

    // Estimate checkout conversions (10% of carts as demo data)
    const checkoutEstimate = Math.ceil(cartsWithItems * 0.1);

    // Conversion rates
    const cartConversionRate = totalViews > 0 ? ((cartsWithItems / totalViews) * 100).toFixed(2) : "0.00";
    const checkoutConversionRate = cartsWithItems > 0 ? ((checkoutEstimate / cartsWithItems) * 100).toFixed(2) : "0.00";

    res.json({
      timestamp: new Date().toISOString(),
      funnel: {
        productViews: {
          total: Math.round(totalViews),
          uniqueProducts: uniqueProductViews,
          valkeySource: "ZREVRANGE trending:global:24h WITHSCORES (cumulative score = views proxy)",
        },
        addToCart: {
          cartSessions: cartsWithItems,
          totalItemsInCarts: totalCartItems,
          conversionRate: `${cartConversionRate}%`,
          valkeySource: "KEYS cart:* + HGETALL",
        },
        wishlist: {
          totalWishlistItems: wishlistCount,
          valkeySource: "KEYS wishlist:* + HGETALL",
        },
        checkout: {
          estimatedCheckouts: checkoutEstimate,
          conversionRate: `${checkoutConversionRate}%`,
          note: "Estimated at 10% of active carts (demo data)",
        },
      },
      summary: {
        viewToCartRate: `${cartConversionRate}%`,
        cartToCheckoutRate: `${checkoutConversionRate}%`,
        overallConversionRate: totalViews > 0 ? ((checkoutEstimate / totalViews) * 100).toFixed(3) + "%" : "0.000%",
      },
      valkeyOps,
      storedIn: "Valkey Sorted Set (trending), Hash (carts, wishlists)",
    });
  } catch (err) {
    res.status(500).json({ error: "conversion_analytics_error", message: err.message });
  }
});

module.exports = router;
