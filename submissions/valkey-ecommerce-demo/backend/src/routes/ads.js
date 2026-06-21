/**
 * Targeted Ads – Valkey Sorted Set (user affinity) + Search
 *
 * Valkey commands:
 *   ZREVRANGE user_affinity:{userId} 0 2 WITHSCORES – get top 3 interest categories
 *   FT.SEARCH @categoryId:{catId}                   – find products per category
 *   ZREVRANGE trending:global:24h 0 5               – fallback trending products
 *   JSON.GET {productId}                             – fetch product details
 */

const express = require("express");
const router = express.Router();
const { valkey } = require("../valkey");

// GET /api/ads/targeted?userId=
router.get("/targeted", async (req, res) => {
  const { userId } = req.query;

  const valkeyOps = [];
  const ads = [];

  try {
    let usedAffinity = false;

    if (userId) {
      // Get top 3 categories from user affinity sorted set
      const affinityKey = `user_affinity:${userId}`;
      const affinityRaw = await valkey.zrevrange(affinityKey, 0, 2, "WITHSCORES");
      valkeyOps.push(`ZREVRANGE ${affinityKey} 0 2 WITHSCORES`);

      const affinities = [];
      for (let i = 0; i < affinityRaw.length; i += 2) {
        affinities.push({ categoryId: affinityRaw[i], score: parseFloat(affinityRaw[i + 1]) });
      }

      if (affinities.length > 0) {
        usedAffinity = true;

        for (const affinity of affinities) {
          try {
            // Escape the categoryId for FT.SEARCH TAG filter
            const escapedCat = affinity.categoryId.replace(/:/g, "\\:");
            const searchResult = await valkey.call(
              "FT.SEARCH", "idx:products",
              `@categoryId:{${escapedCat}}`,
              "LIMIT", "0", "3",
              "RETURN", "5", "name", "price", "brand", "$.images[0].url", "$.images[0].alt"
            );
            valkeyOps.push(`FT.SEARCH idx:products @categoryId:{${affinity.categoryId}} LIMIT 0 3`);

            const total = searchResult[0];
            for (let i = 1; i < searchResult.length; i += 2) {
              const pid = searchResult[i];
              const fields = searchResult[i + 1];
              const obj = { id: pid };
              for (let j = 0; j < fields.length; j += 2) {
                let key = fields[j];
                if (key === "$.images[0].url") key = "image";
                if (key === "$.images[0].alt") key = "imageAlt";
                obj[key] = fields[j + 1];
              }
              ads.push({
                productId: pid,
                name: obj.name || pid,
                price: obj.price ? Number(obj.price) : null,
                brand: obj.brand || null,
                image: obj.image || "/assets/images/thumbs/product-img1.png",
                adType: "targeted",
                targetReason: "Based on your browsing",
                categoryId: affinity.categoryId,
                affinityScore: affinity.score,
              });
            }
          } catch (e) {
            valkeyOps.push(`FT.SEARCH for ${affinity.categoryId} (error: ${e.message})`);
          }
        }
      }
    }

    // Fallback: use trending products if no affinity data or userId not provided
    if (ads.length === 0) {
      const trendingRaw = await valkey.zrevrange("trending:global:24h", 0, 5, "WITHSCORES");
      valkeyOps.push("ZREVRANGE trending:global:24h 0 5 WITHSCORES (fallback — no affinity data)");

      for (let i = 0; i < trendingRaw.length; i += 2) {
        const pid = trendingRaw[i];
        const score = parseFloat(trendingRaw[i + 1]);
        try {
          const raw = await valkey.call("JSON.GET", pid);
          valkeyOps.push(`JSON.GET ${pid}`);
          if (raw) {
            const product = JSON.parse(raw);
            ads.push({
              productId: pid,
              name: product.name,
              price: product.price?.amount || null,
              brand: product.brand || null,
              image: product.images?.[0]?.url || "/assets/images/thumbs/product-img1.png",
              adType: "trending",
              targetReason: "Trending now",
              trendScore: score,
            });
          }
        } catch (_) {}
      }
    }

    // Deduplicate by productId
    const seen = new Set();
    const uniqueAds = ads.filter((ad) => {
      if (seen.has(ad.productId)) return false;
      seen.add(ad.productId);
      return true;
    }).slice(0, 6);

    res.json({
      userId: userId || "guest",
      adType: ads.length > 0 && ads[0].adType === "targeted" ? "targeted" : "trending",
      count: uniqueAds.length,
      ads: uniqueAds,
      valkeyOps,
      storedIn: "Valkey Sorted Set (user_affinity + trending) + Search Index",
    });
  } catch (err) {
    res.status(500).json({ error: "ads_targeted_error", message: err.message });
  }
});

// GET /api/ads/banner
router.get("/banner", async (req, res) => {
  const banners = [
    {
      id: "banner-001",
      title: "Save 10% with VALKEY10",
      subtitle: "Use coupon code VALKEY10 on orders above ₹5,000",
      couponCode: "VALKEY10",
      discount: "10% OFF",
      backgroundColor: "#7C3AED",
      textColor: "#FFFFFF",
      ctaText: "Shop Now",
      ctaUrl: "/shop",
      imageUrl: "/assets/images/banners/valkey-banner.png",
      validUntil: "2026-12-31",
      adType: "coupon",
      priority: 1,
    },
    {
      id: "banner-002",
      title: "New Arrivals — Apple Collection",
      subtitle: "iPhone 15 Pro, MacBook Air M3 & Apple Watch Series 9 now in stock",
      backgroundColor: "#1D1D1F",
      textColor: "#F5F5F7",
      ctaText: "Explore New Arrivals",
      ctaUrl: "/shop?brand=Apple",
      imageUrl: "/assets/images/banners/new-arrivals.png",
      adType: "new_arrivals",
      priority: 2,
    },
    {
      id: "banner-003",
      title: "Trending Deals This Week",
      subtitle: "Up to 40% off on Electronics, Fashion & Home Appliances",
      backgroundColor: "#059669",
      textColor: "#FFFFFF",
      ctaText: "See Trending Deals",
      ctaUrl: "/shop?sort=trending",
      imageUrl: "/assets/images/banners/trending-deals.png",
      adType: "trending_deals",
      priority: 3,
    },
  ];

  res.json({
    count: banners.length,
    banners,
    valkeyOp: "Static promotional banners (no Valkey read required)",
    storedIn: "Hardcoded promotional content",
  });
});

module.exports = router;
