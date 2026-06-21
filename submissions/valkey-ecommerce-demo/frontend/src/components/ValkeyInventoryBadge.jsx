/**
 * ValkeyInventoryBadge – shows real-time stock from Valkey JSON
 * Drop it on any product card or product detail page.
 */
import React, { useEffect, useState } from "react";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default function ValkeyInventoryBadge({ productId }) {
  const [inv, setInv] = useState(null);

  useEffect(() => {
    if (!productId) return;
    const id = productId.startsWith("product:") ? productId : `product:${productId}`;
    fetch(`${API}/api/inventory/${encodeURIComponent(id)}`)
      .then(r => r.json())
      .then(d => setInv(d))
      .catch(() => {});
  }, [productId]);

  if (!inv) return null;

  const { available, stockLevel } = inv;
  const colors = {
    high: { bg: "#C6F6D5", color: "#276749", label: `${available} in stock` },
    low: { bg: "#FEFCBF", color: "#744210", label: `Only ${available} left!` },
    critical: { bg: "#FED7D7", color: "#9B2C2C", label: `Last ${available}!` },
    out: { bg: "#E2E8F0", color: "#718096", label: "Out of stock" },
  };

  const s = colors[stockLevel] || colors.out;

  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      background: s.bg,
      color: s.color,
      borderRadius: 4,
      padding: "2px 8px",
      fontSize: 11,
      fontWeight: 600,
    }}>
      <i className="ph ph-package" style={{ fontSize: 11 }} />
      {s.label}
      <span style={{ fontSize: 9, opacity: 0.7, marginLeft: 2 }}>· JSON.GET</span>
    </span>
  );
}
