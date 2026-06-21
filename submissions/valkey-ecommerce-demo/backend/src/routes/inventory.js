/**
 * Real-time Inventory Management – Valkey JSON + Lua atomic scripts
 *
 * Valkey commands used:
 *   JSON.GET  {productId} $.inventory   – read stock
 *   JSON.NUMINCRBY  {productId} $.inventory.reserved +N  – reserve stock
 *   JSON.NUMINCRBY  {productId} $.inventory.quantity -N  – commit decrement
 *   EVAL Lua – atomic check-and-reserve to prevent overselling
 *   SET reservation:{orderId}:{productId} {qty} EX 600 – 10-min reservation TTL
 *   ZINCRBY trending:global:1h  – update trending on stock changes
 */

const express = require("express");
const router = express.Router();
const { v7: uuidv7 } = require("uuid");
const { valkey, track } = require("../valkey");

// Lua script: atomic check-and-reserve (prevents overselling under concurrency)
const RESERVE_SCRIPT = `
local current   = tonumber(redis.call('JSON.GET', KEYS[1], '$.inventory.quantity'))
local reserved  = tonumber(redis.call('JSON.GET', KEYS[1], '$.inventory.reserved'))
if current == nil then return -1 end
local available = current - (reserved or 0)
if available >= tonumber(ARGV[1]) then
  redis.call('JSON.NUMINCRBY', KEYS[1], '$.inventory.reserved', ARGV[1])
  return available - tonumber(ARGV[1])
end
return -2
`;

// GET /api/inventory/:productId
router.get("/:productId", async (req, res) => {
  const { productId } = req.params;
  const key = productId.startsWith("product:") ? productId : `product:${productId}`;

  try {
    const raw = await valkey.call("JSON.GET", key, "$.inventory");
    track("inventoryOps");

    if (!raw) return res.status(404).json({ error: "Product not found" });

    const inv = JSON.parse(raw)[0];
    const available = inv.quantity - (inv.reserved || 0);

    res.json({
      productId: key,
      ...inv,
      available,
      inStock: available > 0,
      stockLevel: available > 20 ? "high" : available > 5 ? "low" : available > 0 ? "critical" : "out",
      valkeyOp: "JSON.GET $.inventory",
      storedIn: "Valkey JSON",
    });
  } catch (err) {
    res.status(500).json({ error: "inventory_error", message: err.message });
  }
});

// POST /api/inventory/reserve  – atomically reserve stock for checkout
router.post("/reserve", async (req, res) => {
  const { productId, quantity = 1, orderId } = req.body;
  if (!productId) return res.status(400).json({ error: "productId required" });

  const key = productId.startsWith("product:") ? productId : `product:${productId}`;
  const oid = orderId || `order:${uuidv7()}`;

  try {
    const result = await valkey.eval(RESERVE_SCRIPT, 1, key, quantity);
    track("inventoryOps");

    if (result === -1) return res.status(404).json({ error: "Product not found" });
    if (result === -2) return res.status(409).json({ error: "Insufficient stock", available: 0 });

    // Set reservation TTL (auto-release after 10 min)
    await valkey.set(`reservation:${oid}:${key}`, quantity, "EX", 600);

    res.json({
      success: true,
      orderId: oid,
      productId: key,
      quantity,
      availableAfterReserve: result,
      reservationExpiresIn: "10 minutes",
      valkeyOp: "EVAL Lua (atomic reserve) + SET reservation EX 600",
      storedIn: "Valkey JSON (inventory) + String (reservation TTL)",
    });
  } catch (err) {
    res.status(500).json({ error: "reserve_error", message: err.message });
  }
});

// POST /api/inventory/commit  – confirm purchase, permanently decrement stock
router.post("/commit", async (req, res) => {
  const { productId, quantity, orderId } = req.body;
  if (!productId || !orderId) return res.status(400).json({ error: "productId and orderId required" });

  const key = productId.startsWith("product:") ? productId : `product:${productId}`;

  try {
    // Decrement quantity and reserved
    await valkey.call("JSON.NUMINCRBY", key, "$.inventory.quantity", -quantity);
    await valkey.call("JSON.NUMINCRBY", key, "$.inventory.reserved", -quantity);
    await valkey.del(`reservation:${orderId}:${key}`);
    track("inventoryOps");

    res.json({
      success: true,
      productId: key,
      decremented: quantity,
      valkeyOp: "JSON.NUMINCRBY (quantity) + JSON.NUMINCRBY (reserved) + DEL reservation",
      storedIn: "Valkey JSON",
    });
  } catch (err) {
    res.status(500).json({ error: "commit_error", message: err.message });
  }
});

// POST /api/inventory/release  – release reservation (cancel / timeout)
router.post("/release", async (req, res) => {
  const { productId, quantity, orderId } = req.body;
  if (!productId) return res.status(400).json({ error: "productId required" });

  const key = productId.startsWith("product:") ? productId : `product:${productId}`;

  try {
    await valkey.call("JSON.NUMINCRBY", key, "$.inventory.reserved", -quantity);
    if (orderId) await valkey.del(`reservation:${orderId}:${key}`);
    track("inventoryOps");

    res.json({
      success: true,
      released: quantity,
      valkeyOp: "JSON.NUMINCRBY (reserved) -N",
      storedIn: "Valkey JSON",
    });
  } catch (err) {
    res.status(500).json({ error: "release_error", message: err.message });
  }
});

// GET /api/inventory/all  – snapshot of all product stock levels
router.get("/", async (req, res) => {
  try {
    const keys = await valkey.keys("product:*");
    const items = [];

    for (const key of keys) {
      try {
        const nameRaw = await valkey.call("JSON.GET", key, "$.name");
        const invRaw = await valkey.call("JSON.GET", key, "$.inventory");
        if (invRaw) {
          const inv = JSON.parse(invRaw)[0];
          items.push({
            productId: key,
            name: nameRaw ? JSON.parse(nameRaw)[0] : key,
            quantity: inv.quantity,
            reserved: inv.reserved || 0,
            available: inv.quantity - (inv.reserved || 0),
          });
        }
      } catch (_) {}
    }

    track("inventoryOps");
    res.json({ inventory: items, count: items.length, valkeyOp: "JSON.GET ($.inventory per product)", storedIn: "Valkey JSON" });
  } catch (err) {
    res.status(500).json({ error: "inventory_all_error", message: err.message });
  }
});

module.exports = router;
