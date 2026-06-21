/**
 * Cart Management – Valkey Hash
 *
 * Key: cart:{userId}
 * Field: productId  →  JSON string with { quantity, name, price, image }
 * TTL: 7 days (604800s) — abandoned carts auto-expire
 *
 * Valkey commands used:
 *   HSET   – add / update item
 *   HGETALL – fetch full cart
 *   HDEL   – remove item
 *   DEL    – clear cart
 *   EXPIRE – reset abandon TTL
 */

const express = require("express");
const router = express.Router();
const { valkey, track } = require("../valkey");
const { recordFact } = require("../breeth");

const CART_TTL = 604800; // 7 days

function cartKey(userId) {
  return `cart:${userId}`;
}

// GET /api/cart?userId=xxx
router.get("/", async (req, res) => {
  const userId = req.query.userId || req.headers["x-user-id"] || "guest:demo";
  try {
    const raw = await valkey.hgetall(cartKey(userId));
    track("cartOps");

    const items = raw
      ? Object.entries(raw).map(([productId, val]) => ({
          productId,
          ...JSON.parse(val),
        }))
      : [];

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

    res.json({
      userId,
      items,
      subtotal,
      itemCount: items.length,
      valkeyKey: cartKey(userId),
      valkeyOp: "HGETALL",
      storedIn: "Valkey Hash",
    });
  } catch (err) {
    res.status(500).json({ error: "cart_error", message: err.message });
  }
});

// POST /api/cart/items
router.post("/items", async (req, res) => {
  const { userId = "guest:demo", productId, name, price, image, quantity = 1 } = req.body;
  if (!productId) return res.status(400).json({ error: "productId required" });

  try {
    const key = cartKey(userId);

    // Check if item already exists; merge quantity
    const existing = await valkey.hget(key, productId);
    const prev = existing ? JSON.parse(existing) : null;
    const newQty = prev ? prev.quantity + quantity : quantity;

    const item = { name, price, image, quantity: newQty };
    await valkey.hset(key, productId, JSON.stringify(item));
    await valkey.expire(key, CART_TTL);
    track("cartOps");

    // Track in Breeth for personalization
    recordFact(userId, "added_to_cart", productId, { quantity: newQty, price });

    res.json({
      success: true,
      productId,
      quantity: newQty,
      valkeyKey: key,
      valkeyOp: "HSET + EXPIRE",
      storedIn: "Valkey Hash (cart)",
    });
  } catch (err) {
    res.status(500).json({ error: "cart_error", message: err.message });
  }
});

// PATCH /api/cart/items/:productId
router.patch("/items/:productId", async (req, res) => {
  const { userId = "guest:demo", quantity } = req.body;
  const { productId } = req.params;

  try {
    const key = cartKey(userId);
    const existing = await valkey.hget(key, productId);
    if (!existing) return res.status(404).json({ error: "Item not in cart" });

    const item = JSON.parse(existing);
    item.quantity = quantity;
    await valkey.hset(key, productId, JSON.stringify(item));
    await valkey.expire(key, CART_TTL);
    track("cartOps");

    res.json({ success: true, productId, quantity, valkeyOp: "HSET", storedIn: "Valkey Hash" });
  } catch (err) {
    res.status(500).json({ error: "cart_error", message: err.message });
  }
});

// DELETE /api/cart/items/:productId
router.delete("/items/:productId", async (req, res) => {
  const userId = req.query.userId || req.headers["x-user-id"] || "guest:demo";
  const { productId } = req.params;

  try {
    await valkey.hdel(cartKey(userId), productId);
    track("cartOps");
    res.json({ success: true, valkeyOp: "HDEL", storedIn: "Valkey Hash" });
  } catch (err) {
    res.status(500).json({ error: "cart_error", message: err.message });
  }
});

// DELETE /api/cart  – clear cart
router.delete("/", async (req, res) => {
  const userId = req.query.userId || req.headers["x-user-id"] || "guest:demo";
  try {
    await valkey.del(cartKey(userId));
    track("cartOps");
    res.json({ success: true, valkeyOp: "DEL", storedIn: "Valkey Hash" });
  } catch (err) {
    res.status(500).json({ error: "cart_error", message: err.message });
  }
});

// POST /api/cart/coupon  – validate & apply coupon
router.post("/coupon", async (req, res) => {
  const { userId = "guest:demo", couponCode, subtotal } = req.body;
  if (!couponCode) return res.status(400).json({ error: "couponCode required" });

  try {
    const raw = await valkey.call("JSON.GET", `coupon:${couponCode.toUpperCase()}`);
    track("cartOps");

    if (!raw) return res.status(404).json({ error: "Coupon not found" });

    const coupon = JSON.parse(raw);
    const now = new Date();

    if (!coupon.active) return res.status(400).json({ error: "Coupon inactive" });
    if (new Date(coupon.validUntil) < now) return res.status(400).json({ error: "Coupon expired" });
    if (coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ error: "Coupon usage limit reached" });
    if (subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        error: "Minimum order not met",
        required: coupon.minOrderAmount,
        current: subtotal,
      });
    }

    let discount = 0;
    if (coupon.type === "percentage") {
      discount = Math.min((subtotal * coupon.value) / 100, coupon.maxDiscount);
    } else {
      discount = coupon.value;
    }

    // Check if user already used this coupon
    const alreadyUsed = await valkey.sismember(`coupon_used:${couponCode.toUpperCase()}`, userId);
    if (alreadyUsed) return res.status(400).json({ error: "Coupon already used by this user" });

    res.json({
      success: true,
      coupon: { code: coupon.code, type: coupon.type, value: coupon.value },
      discount: Math.round(discount),
      finalTotal: subtotal - Math.round(discount),
      valkeyOp: "JSON.GET + SISMEMBER",
      storedIn: "Valkey JSON + Set",
    });
  } catch (err) {
    res.status(500).json({ error: "coupon_error", message: err.message });
  }
});

module.exports = router;
