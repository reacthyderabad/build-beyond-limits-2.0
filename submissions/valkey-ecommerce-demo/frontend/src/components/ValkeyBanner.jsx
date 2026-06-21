/**
 * ValkeyBanner – shows a real-time strip at the top of the page
 * displaying which Valkey features are active right now.
 */
import React, { useState } from "react";
import { useValkey } from "../context/ValkeyContext";

const FEATURES = [
  { label: "Cart → Valkey Hash", icon: "ph-shopping-cart-simple", color: "#48BB78" },
  { label: "Sessions → Valkey String TTL", icon: "ph-lock-key", color: "#4299E1" },
  { label: "Products → Valkey JSON", icon: "ph-database", color: "#ED8936" },
  { label: "Inventory → Lua Atomic", icon: "ph-package", color: "#9F7AEA" },
  { label: "Search → FT.SEARCH", icon: "ph-magnifying-glass", color: "#48BB78" },
  { label: "AI Memory → Breeth + Valkey", icon: "ph-robot", color: "#F6AD55" },
  { label: "Trending → Valkey Sorted Set", icon: "ph-trend-up", color: "#FC8181" },
];

export default function ValkeyBanner() {
  const { valkeyStats } = useValkey();
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div style={{
      background: "#1A202C",
      borderBottom: "2px solid #38B2AC",
      padding: "6px 0",
      overflow: "hidden",
      position: "relative",
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 24,
        animation: "scrollBanner 30s linear infinite",
        whiteSpace: "nowrap",
        width: "max-content",
      }}>
        {[...FEATURES, ...FEATURES].map((f, i) => (
          <span key={i} style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            color: "#E2E8F0",
            padding: "0 8px",
          }}>
            <i className={`ph ${f.icon}`} style={{ color: f.color, fontSize: 14 }} />
            <span style={{ color: f.color, fontWeight: 600 }}>{f.label}</span>
          </span>
        ))}
      </div>

      <div style={{
        position: "absolute",
        right: 8,
        top: "50%",
        transform: "translateY(-50%)",
        display: "flex",
        alignItems: "center",
        gap: 6,
        background: "#2D3748",
        borderRadius: 20,
        padding: "2px 10px",
      }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#68D391", display: "inline-block", animation: "pulse 2s infinite" }} />
        <span style={{ fontSize: 10, color: "#68D391", fontWeight: 700 }}>VALKEY LIVE</span>
        {valkeyStats && (
          <span style={{ fontSize: 10, color: "#A0AEC0" }}>{valkeyStats.usedMemory}</span>
        )}
        <button onClick={() => setVisible(false)} style={{ background: "none", border: "none", color: "#718096", cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0 }}>×</button>
      </div>

      <style>{`
        @keyframes scrollBanner {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
