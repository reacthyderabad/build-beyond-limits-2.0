import React, { useState } from "react";
import { useValkey } from "../context/ValkeyContext";

const FEATURE_ICONS = {
  ShoppingCart: "ph-shopping-cart-simple",
  Lock: "ph-lock-key",
  Database: "ph-database",
  Package: "ph-package",
  Robot: "ph-robot",
  MagnifyingGlass: "ph-magnifying-glass",
  ChartBar: "ph-chart-bar",
  TrendUp: "ph-trend-up",
};

const FEATURE_COLORS = {
  "Cart Management": "#48BB78",
  "Session Storage": "#4299E1",
  "Product Catalog Cache": "#ED8936",
  "Real-time Inventory": "#9F7AEA",
  "AI Conversation Cache": "#F6AD55",
  "Product Search": "#48BB78",
  "User Affinity": "#4299E1",
  "Trending Products": "#FC8181",
};

export default function ValkeyMonitor() {
  const { valkeyStats, lastValkeyOp, cart } = useValkey();
  const [open, setOpen] = useState(false);

  if (!valkeyStats) return null;

  const { activeFeatures, featureStats, usageCounters, usedMemory } = valkeyStats;

  return (
    <>
      {/* Floating toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          background: "#38B2AC",
          color: "#fff",
          border: "none",
          borderRadius: "50px",
          padding: "12px 20px",
          fontSize: 14,
          fontWeight: 700,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
          boxShadow: "0 4px 20px rgba(56,178,172,0.5)",
          transition: "all 0.2s",
        }}
        title="Valkey Live Monitor"
      >
        <span style={{ display: "flex", alignItems: "center" }}>
          <i className="ph ph-lightning" style={{ fontSize: 18 }} />
        </span>
        Valkey Live
        <span style={{
          background: "#68D391",
          borderRadius: "50%",
          width: 8,
          height: 8,
          display: "inline-block",
          animation: "pulse 2s infinite",
        }} />
      </button>

      {/* Panel */}
      {open && (
        <div style={{
          position: "fixed",
          bottom: 80,
          right: 24,
          zIndex: 9998,
          background: "#1A202C",
          color: "#E2E8F0",
          borderRadius: 16,
          padding: 0,
          width: 380,
          maxHeight: "80vh",
          overflowY: "auto",
          boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
          fontFamily: "'Segoe UI', system-ui, sans-serif",
        }}>
          {/* Header */}
          <div style={{ background: "#2D3748", borderRadius: "16px 16px 0 0", padding: "16px 20px", borderBottom: "1px solid #4A5568" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#68D391", display: "flex", alignItems: "center", gap: 8 }}>
                  <i className="ph ph-lightning" />
                  Valkey Live Monitor
                </div>
                <div style={{ fontSize: 11, color: "#A0AEC0", marginTop: 2 }}>
                  Real-time view of Valkey operations
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "#68D391" }}>● CONNECTED</div>
                <div style={{ fontSize: 11, color: "#A0AEC0" }}>{usedMemory || "—"} used</div>
              </div>
            </div>
          </div>

          <div style={{ padding: "16px 20px" }}>
            {/* Last operation */}
            {lastValkeyOp && (
              <div style={{ background: "#2D3748", borderRadius: 8, padding: "10px 14px", marginBottom: 16, borderLeft: "3px solid #68D391" }}>
                <div style={{ fontSize: 10, color: "#68D391", fontWeight: 700, textTransform: "uppercase", marginBottom: 4 }}>
                  Last Valkey Operation
                </div>
                <div style={{ fontSize: 12, color: "#F6E05E", fontFamily: "monospace" }}>{lastValkeyOp.op}</div>
                <div style={{ fontSize: 11, color: "#A0AEC0", marginTop: 2 }}>{lastValkeyOp.store}</div>
              </div>
            )}

            {/* Key counts */}
            <div style={{ fontSize: 11, color: "#68D391", fontWeight: 700, textTransform: "uppercase", marginBottom: 10 }}>
              Active Keys by Domain
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
              {[
                { label: "Carts", value: featureStats.activeCarts, icon: "ph-shopping-cart-simple", color: "#48BB78" },
                { label: "Sessions", value: featureStats.activeSessions, icon: "ph-lock-key", color: "#4299E1" },
                { label: "Products", value: featureStats.cachedProducts, icon: "ph-database", color: "#ED8936" },
                { label: "Coupons", value: featureStats.coupons, icon: "ph-tag", color: "#9F7AEA" },
                { label: "AI Chats", value: featureStats.aiConversations, icon: "ph-robot", color: "#F6AD55" },
                { label: "Trending", value: featureStats.trendingSets, icon: "ph-trend-up", color: "#FC8181" },
              ].map(({ label, value, icon, color }) => (
                <div key={label} style={{ background: "#2D3748", borderRadius: 8, padding: "10px 8px", textAlign: "center" }}>
                  <i className={`ph ${icon}`} style={{ fontSize: 18, color }} />
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#E2E8F0", marginTop: 4 }}>{value}</div>
                  <div style={{ fontSize: 10, color: "#A0AEC0" }}>{label}</div>
                </div>
              ))}
            </div>

            {/* Current cart summary */}
            {cart.itemCount > 0 && (
              <div style={{ background: "#2D3748", borderRadius: 8, padding: "10px 14px", marginBottom: 16, borderLeft: "3px solid #4299E1" }}>
                <div style={{ fontSize: 10, color: "#4299E1", fontWeight: 700, textTransform: "uppercase", marginBottom: 6 }}>
                  Your Cart (Valkey Hash)
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "#A0AEC0" }}>
                    <i className="ph ph-package" /> {cart.itemCount} item{cart.itemCount !== 1 ? "s" : ""}
                  </span>
                  <span style={{ color: "#F6E05E", fontWeight: 700 }}>
                    ₹{cart.subtotal?.toLocaleString("en-IN")}
                  </span>
                </div>
                <div style={{ fontSize: 10, color: "#68D391", fontFamily: "monospace", marginTop: 4 }}>
                  HGETALL cart:{cart.userId?.slice(0, 20)}...
                </div>
              </div>
            )}

            {/* Active features */}
            <div style={{ fontSize: 11, color: "#68D391", fontWeight: 700, textTransform: "uppercase", marginBottom: 10 }}>
              Valkey Features in Use
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {(activeFeatures || []).map((f) => (
                <div key={f.name} style={{
                  background: "#2D3748",
                  borderRadius: 8,
                  padding: "8px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  opacity: f.active ? 1 : 0.5,
                }}>
                  <i className={`ph ${FEATURE_ICONS[f.icon] || "ph-circle"}`}
                    style={{ fontSize: 16, color: FEATURE_COLORS[f.name] || "#68D391", flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#E2E8F0", display: "flex", justifyContent: "space-between" }}>
                      <span>{f.name}</span>
                      <span style={{ fontSize: 10, color: f.active ? "#68D391" : "#718096" }}>
                        {f.active ? "● ACTIVE" : "○ idle"}
                      </span>
                    </div>
                    <div style={{ fontSize: 10, color: "#F6E05E", fontFamily: "monospace", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {f.key}
                    </div>
                    <div style={{ fontSize: 10, color: "#718096" }}>{f.description}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Usage counters */}
            {usageCounters && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 11, color: "#68D391", fontWeight: 700, textTransform: "uppercase", marginBottom: 8 }}>
                  API Call Counters
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  {Object.entries(usageCounters).map(([key, val]) => (
                    <div key={key} style={{ background: "#2D3748", borderRadius: 6, padding: "6px 10px", display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                      <span style={{ color: "#A0AEC0" }}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span style={{ color: "#F6E05E", fontWeight: 700 }}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ marginTop: 16, padding: "10px 0", borderTop: "1px solid #4A5568", fontSize: 10, color: "#718096", textAlign: "center" }}>
              Valkey Bundle 9 · JSON · Search · Sorted Sets · Hashes · Strings
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </>
  );
}
