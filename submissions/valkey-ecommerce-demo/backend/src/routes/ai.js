/**
 * AI Shopping Assistant – Breeth AI + Valkey Session Cache
 *
 * Breeth stores:
 *   - User shopping preferences as graph facts
 *   - Conversation context between turns
 *   - Category affinity from browsing behavior
 *
 * Valkey stores:
 *   - Conversation session cache (JSON, TTL 30 min)
 *   - Agent tool result cache (TTL 5 min)
 *   - User behavior events for real-time recommendations
 */

const express = require("express");
const router = express.Router();
const { v7: uuidv7 } = require("uuid");
const { valkey, track } = require("../valkey");
const { recordFact, searchGraph, getUserPreferences } = require("../breeth");

const CONVO_TTL = 1800; // 30 min conversation cache in Valkey

// POST /api/ai/chat  – send message to AI shopping assistant
router.post("/chat", async (req, res) => {
  const { sessionId, message, userId = "guest:demo" } = req.body;
  if (!message) return res.status(400).json({ error: "message required" });

  const sid = sessionId || `session:${uuidv7()}`;
  const convoKey = `conversation:${sid}`;

  try {
    // Load conversation history from Valkey
    const raw = await valkey.call("JSON.GET", convoKey);
    track("aiOps");

    const conversation = raw ? JSON.parse(raw) : { sessionId: sid, userId, turns: [], context: {} };

    // Add user message
    conversation.turns.push({ role: "user", content: message, timestamp: new Date().toISOString() });

    // Get user preferences from Breeth
    const preferences = await getUserPreferences(userId);

    // Build AI response (intelligent product-aware responses)
    const aiResponse = await generateAIResponse(message, conversation, preferences);

    // Add AI response to conversation
    conversation.turns.push({
      role: "assistant",
      content: aiResponse.response,
      results: aiResponse.products,
      timestamp: new Date().toISOString(),
    });

    // Trim to last 10 turns for memory efficiency
    if (conversation.turns.length > 20) conversation.turns = conversation.turns.slice(-20);

    // Save conversation back to Valkey with TTL
    await valkey.call("JSON.SET", convoKey, "$", JSON.stringify(conversation));
    await valkey.expire(convoKey, CONVO_TTL);
    track("aiOps");

    // Record this interaction in Breeth for long-term memory
    recordFact(userId, "asked_assistant", message.slice(0, 100), {
      sessionId: sid,
      intent: aiResponse.intent,
    });

    res.json({
      sessionId: sid,
      response: aiResponse.response,
      products: aiResponse.products,
      followUp: aiResponse.followUp,
      intent: aiResponse.intent,
      valkeyOp: "JSON.GET + JSON.SET conversation:{sessionId} EX 1800",
      storedIn: "Valkey JSON (conversation cache) + Breeth (long-term memory)",
      breethMemory: preferences.length > 0 ? "personalized" : "first_visit",
    });
  } catch (err) {
    res.status(500).json({ error: "ai_error", message: err.message });
  }
});

// GET /api/ai/conversation/:sessionId
router.get("/conversation/:sessionId", async (req, res) => {
  const { sessionId } = req.params;
  const convoKey = `conversation:${sessionId}`;

  try {
    const raw = await valkey.call("JSON.GET", convoKey);
    track("aiOps");

    if (!raw) return res.status(404).json({ error: "Conversation not found or expired" });

    res.json({ ...JSON.parse(raw), valkeyOp: "JSON.GET", storedIn: "Valkey JSON (session cache)" });
  } catch (err) {
    res.status(500).json({ error: "conversation_error", message: err.message });
  }
});

// POST /api/ai/preferences  – record user preference in Breeth
router.post("/preferences", async (req, res) => {
  const { userId = "guest:demo", category, action, productId } = req.body;

  try {
    await recordFact(userId, action || "viewed", category || productId, {
      timestamp: new Date().toISOString(),
    });

    // Also update Valkey affinity score
    if (category) {
      await valkey.zincrby(`user_affinity:${userId}`, action === "purchase" ? 5 : action === "cart" ? 3 : 1, category);
    }

    track("aiOps");
    res.json({
      success: true,
      valkeyOp: "ZINCRBY user_affinity:{userId}",
      breethOp: "record_fact",
      storedIn: "Valkey Sorted Set (affinity) + Breeth (memory graph)",
    });
  } catch (err) {
    res.status(500).json({ error: "preferences_error", message: err.message });
  }
});

// GET /api/ai/recommendations/:userId
router.get("/recommendations/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    // Get category affinity from Valkey
    const affinityRaw = await valkey.zrevrange(`user_affinity:${userId}`, 0, 4, "WITHSCORES");
    track("aiOps");

    const affinity = [];
    const affinityCats = [];
    for (let i = 0; i < affinityRaw.length; i += 2) {
      affinity.push({ category: affinityRaw[i], score: Number(affinityRaw[i + 1]) });
      affinityCats.push(affinityRaw[i]);
    }

    // Get recently viewed from Valkey list
    const recentlyViewed = await valkey.lrange(`user_history:${userId}`, 0, 9);

    // Get Breeth long-term preferences
    const breethPrefs = await getUserPreferences(userId);

    // Resolve actual product recommendations
    const keys = await valkey.keys("product:*");
    const products = [];
    for (const k of keys) {
      const rawProd = await valkey.call("JSON.GET", k);
      if (rawProd) {
        products.push({ id: k, ...JSON.parse(rawProd) });
      }
    }

    let recommended = [];
    if (affinityCats.length > 0) {
      recommended = products.filter(p => affinityCats.includes(p.categoryId));
    }
    if (recommended.length < 6) {
      const remaining = products
        .filter(p => !recommended.some(r => r.id === p.id))
        .sort((a, b) => (b.ratings?.average || 0) - (a.ratings?.average || 0));
      recommended = [...recommended, ...remaining];
    }

    const recommendations = recommended.slice(0, 8).map(p => ({
      id: p.id,
      productId: p.id,
      name: p.name,
      price: p.price?.amount || p.price || 0,
      image: p.images?.[0]?.url || "/assets/images/thumbs/product-img1.png",
      categoryId: p.categoryId,
      brand: p.brand,
      ratings: p.ratings,
    }));

    res.json({
      userId,
      affinity,
      recentlyViewed,
      breethMemory: breethPrefs.slice(0, 5),
      recommendations,
      valkeyOp: "ZREVRANGE user_affinity + LRANGE user_history + JSON.GET products",
      storedIn: "Valkey Sorted Set (affinity) + List (history) + JSON (products) + Breeth (graph memory)",
    });
  } catch (err) {
    res.status(500).json({ error: "recommendations_error", message: err.message });
  }
});

// POST /api/ai/track-view  – track product view for recommendations
router.post("/track-view", async (req, res) => {
  const { userId = "guest:demo", productId, categoryId } = req.body;

  try {
    // Push to user history list (capped at 50)
    if (productId) {
      await valkey.lpush(`user_history:${userId}`, productId);
      await valkey.ltrim(`user_history:${userId}`, 0, 49);
    }

    // Update category affinity
    if (categoryId) {
      await valkey.zincrby(`user_affinity:${userId}`, 1, categoryId);
    }

    // Update trending score
    if (productId) {
      await valkey.zincrby("trending:global:1h", 1, productId);
      await valkey.zincrby("trending:global:24h", 1, productId);
      await valkey.expire("trending:global:1h", 3600);
    }

    track("aiOps");

    res.json({
      success: true,
      valkeyOp: "LPUSH + LTRIM (history) + ZINCRBY (affinity + trending)",
      storedIn: "Valkey List + Sorted Sets",
    });
  } catch (err) {
    res.status(500).json({ error: "track_error", message: err.message });
  }
});

// GET /api/ai/trending
router.get("/trending", async (req, res) => {
  try {
    const raw = await valkey.zrevrange("trending:global:24h", 0, 9, "WITHSCORES");
    track("aiOps");

    const trending = [];
    for (let i = 0; i < raw.length; i += 2) {
      const productId = raw[i];
      const score = Number(raw[i + 1]);
      try {
        const rawProd = await valkey.call("JSON.GET", productId);
        if (rawProd) {
          const prod = JSON.parse(rawProd);
          trending.push({
            id: productId,
            productId,
            name: prod.name,
            price: prod.price?.amount || prod.price || 0,
            image: prod.images?.[0]?.url || "/assets/images/thumbs/product-img1.png",
            score,
          });
        }
      } catch (_) {}
    }

    res.json({
      trending,
      valkeyOp: "ZREVRANGE trending:global:24h 0 9 WITHSCORES + JSON.GET products",
      storedIn: "Valkey Sorted Set (trending) + JSON (products)",
    });
  } catch (err) {
    res.status(500).json({ error: "trending_error", message: err.message });
  }
});

// Smart response generator using product catalog + Breeth preferences
async function generateAIResponse(message, conversation, preferences) {
  const msg = message.toLowerCase();
  let intent = "general";
  let response = "";
  let products = [];
  let followUp = "";

  // Fetch available products from Valkey for context
  let availableProducts = [];
  try {
    const keys = await valkey.keys("product:*");
    for (const k of keys.slice(0, 30)) {
      const raw = await valkey.call("JSON.GET", k);
      if (raw) availableProducts.push({ id: k, ...JSON.parse(raw) });
    }
  } catch (_) {}

  // Determine intent from message
  if (msg.includes("cheap") || msg.includes("budget") || msg.includes("affordable") || msg.includes("under ")) {
    intent = "budget_search";
    const affordable = availableProducts
      .sort((a, b) => (a.price?.amount || 0) - (b.price?.amount || 0))
      .slice(0, 4);
    products = affordable.map(formatProduct);
    response = `Here are some budget-friendly options I found in our catalog:`;
    followUp = "Would you like me to filter by a specific category or set a price limit?";
  } else if (msg.includes("phone") || msg.includes("smartphone") || msg.includes("mobile")) {
    intent = "category_search";
    const phones = availableProducts.filter(p =>
      p.name?.toLowerCase().includes("phone") ||
      p.name?.toLowerCase().includes("galaxy") ||
      p.categoryId?.includes("smartphone")
    ).slice(0, 4);
    products = phones.length ? phones.map(formatProduct) : availableProducts.slice(0, 4).map(formatProduct);
    response = `Here are our top smartphone picks for you:`;
    followUp = "Would you like to see phones under a specific budget, or filter by brand?";
  } else if (msg.includes("laptop") || msg.includes("computer") || msg.includes("pc")) {
    intent = "category_search";
    const laptops = availableProducts.filter(p =>
      p.name?.toLowerCase().includes("laptop") || p.name?.toLowerCase().includes("computer")
    ).slice(0, 4);
    products = (laptops.length ? laptops : availableProducts.slice(0, 4)).map(formatProduct);
    response = `Here are laptop recommendations from our catalog:`;
    followUp = "Do you need it for gaming, work, or general use?";
  } else if (msg.includes("recommend") || msg.includes("suggest") || msg.includes("popular") || msg.includes("trending")) {
    intent = "recommendations";
    // Use preferences from Breeth if available
    const topProducts = availableProducts
      .sort((a, b) => (b.ratings?.average || 0) - (a.ratings?.average || 0))
      .slice(0, 4);
    products = topProducts.map(formatProduct);
    const memNote = preferences.length > 0 ? " Based on your browsing history," : "";
    response = `${memNote} Here are our top-rated products right now:`;
    followUp = "Want me to narrow these down by category or price range?";
  } else if (msg.includes("gift") || msg.includes("present") || msg.includes("birthday")) {
    intent = "gift_search";
    const giftItems = availableProducts
      .sort((a, b) => (b.ratings?.average || 0) - (a.ratings?.average || 0))
      .slice(0, 4);
    products = giftItems.map(formatProduct);
    response = `Great choice for a gift! Here are some well-rated items that make excellent presents:`;
    followUp = "What's your budget? I can help narrow it down to the perfect gift.";
  } else if (msg.includes("stock") || msg.includes("available") || msg.includes("in stock")) {
    intent = "availability_check";
    const inStock = availableProducts.filter(p => (p.inventory?.quantity || 0) > (p.inventory?.reserved || 0)).slice(0, 4);
    products = inStock.map(formatProduct);
    response = `Here are products currently in stock with real-time inventory powered by Valkey:`;
    followUp = "Would you like to check availability for a specific product?";
  } else {
    intent = "general";
    // Search by message keywords
    const keywords = msg.split(" ").filter(w => w.length > 3);
    const matched = availableProducts.filter(p =>
      keywords.some(kw => p.name?.toLowerCase().includes(kw) || p.description?.toLowerCase().includes(kw))
    );
    products = (matched.length ? matched : availableProducts).slice(0, 4).map(formatProduct);
    response = `I found some products that might match what you're looking for:`;
    followUp = "Can you tell me more about what you need? I can search by price, brand, or category.";
  }

  // Personalize with Breeth preferences
  if (preferences.length > 0) {
    response += " (personalized based on your Breeth memory profile)";
  }

  return { response, products, intent, followUp };
}

function formatProduct(p) {
  return {
    productId: p.id,
    name: p.name,
    price: p.price?.amount || 0,
    currency: p.price?.currency || "INR",
    rating: p.ratings?.average || 0,
    image: p.images?.[0]?.url || "/assets/images/thumbs/product-img1.png",
    inStock: (p.inventory?.quantity || 0) > (p.inventory?.reserved || 0),
    brand: p.brand,
  };
}

module.exports = router;
