import React, { useState, useEffect, useCallback } from "react";
import HeaderTwo from "../components/HeaderTwo";
import FooterTwo from "../components/FooterTwo";
import Breadcrumb from "../components/Breadcrumb";
import ColorInit from "../helper/ColorInit";
import ScrollToTop from "react-scroll-to-top";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";
const VALKEY_GREEN = "#00a86b";
const VALKEY_GREEN_BG = "#e6f9f1";
const TEAL = "#38b2ac";

const PRODUCT_IMAGES = {
  "Galaxy Ultra Pro": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=48&h=48&fit=crop",
  "Dell XPS 15": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=48&h=48&fit=crop",
  "Nike Air Max": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=48&h=48&fit=crop",
  "Instant Pot": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=48&h=48&fit=crop",
  "Sony WF-1000XM5": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=48&h=48&fit=crop",
  "Adidas Yoga Mat": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=48&h=48&fit=crop",
  "iPhone 15 Pro": "https://images.unsplash.com/photo-1694819488591-a43907d1c5cc?w=48&h=48&fit=crop",
  "MacBook Air M3": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=48&h=48&fit=crop",
  "OnePlus 12": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=48&h=48&fit=crop",
  "Bose QC45": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=48&h=48&fit=crop",
  "Apple Watch": "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=48&h=48&fit=crop",
  "Dyson V11": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=48&h=48&fit=crop",
  "Levi's Jeans": "https://images.unsplash.com/photo-1542272604-787c3835535d?w=48&h=48&fit=crop",
  "Ray-Ban": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=48&h=48&fit=crop",
  "JBL Charge 5": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=48&h=48&fit=crop",
  "HP Spectre": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=48&h=48&fit=crop",
  "Fitbit": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=48&h=48&fit=crop",
  "iRobot Roomba": "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=48&h=48&fit=crop",
};
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=48&h=48&fit=crop";

function getProductImage(name) {
  if (!name) return FALLBACK_IMAGE;
  for (const key of Object.keys(PRODUCT_IMAGES)) {
    if (name.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(name.toLowerCase())) {
      return PRODUCT_IMAGES[key];
    }
  }
  return FALLBACK_IMAGE;
}

function Spinner() {
  return (
    <div style={{
      display: "inline-block", width: 22, height: 22,
      border: "3px solid #e2e8f0", borderTopColor: TEAL,
      borderRadius: "50%", animation: "spin 0.7s linear infinite",
    }} />
  );
}

function ValkeyBadge({ cmd }) {
  return (
    <span style={{
      display: "inline-block", fontFamily: "monospace", fontSize: 10, fontWeight: 600,
      color: VALKEY_GREEN, background: VALKEY_GREEN_BG, borderRadius: 4,
      padding: "2px 6px", marginLeft: 8,
    }}>
      {cmd}
    </span>
  );
}

const VALKEY_FEATURES = [
  { name: "JSON Storage", description: "Products, carts, user profiles stored as JSON documents", cmd: "JSON.SET / JSON.GET", icon: "ph-brackets-curly", color: "#4299e1" },
  { name: "Sorted Sets (Trending)", description: "Real-time product popularity ranking by view score", cmd: "ZADD / ZREVRANGE", icon: "ph-chart-line-up", color: "#48bb78" },
  { name: "Session Management", description: "User sessions stored with TTL expiry", cmd: "SET / GET / EXPIRE", icon: "ph-lightning", color: TEAL },
  { name: "Cart Operations", description: "Atomic cart updates with JSON path operations", cmd: "JSON.NUMINCRBY", icon: "ph-shopping-cart", color: "#ed8936" },
  { name: "Wishlist Sets", description: "User wishlists as JSON arrays", cmd: "JSON.ARRAPPEND", icon: "ph-heart", color: "#f56565" },
  { name: "Inventory Tracking", description: "Real-time stock reservations with atomic updates", cmd: "JSON.NUMINCRBY", icon: "ph-warehouse", color: "#9f7aea" },
  { name: "Search (FT.SEARCH)", description: "Full-text product search with filters", cmd: "FT.SEARCH idx:products", icon: "ph-magnifying-glass", color: "#718096" },
  { name: "TTL / Expiry", description: "Auto-expiring sessions and cache entries", cmd: "EXPIRE / TTL", icon: "ph-timer", color: "#b7791f" },
];

function apiFetch(path) {
  return fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
  }).then(r => r.json()).catch(() => null);
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [valkeyStats, setValkeyStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [a, vs, prods] = await Promise.all([
      apiFetch("/api/analytics"),
      apiFetch("/api/valkey-stats"),
      apiFetch("/api/products"),
    ]);
    setAnalytics(a);
    setValkeyStats(vs);
    setProducts(Array.isArray(prods) ? prods : (prods?.products || []));
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const trending = analytics?.trendingProducts || [];
  const maxScore = trending[0]?.score || 1;
  const categories = analytics?.categoryDistribution || analytics?.categories || [];
  const maxCatCount = Math.max(...categories.map(c => c.count || c.productCount || 0), 1);

  const metricCards = [
    { label: "Total Products", value: analytics?.totalProducts ?? products.length, icon: "ph-package", color: "#4299e1", cmd: "KEYS product:*" },
    { label: "Active Users", value: analytics?.activeUsers, icon: "ph-users", color: "#48bb78", cmd: "SMEMBERS active_users" },
    { label: "Active Carts", value: analytics?.activeCarts, icon: "ph-shopping-cart", color: "#ed8936", cmd: "KEYS cart:*" },
    { label: "Active Sessions", value: analytics?.activeSessions, icon: "ph-lightning", color: TEAL, cmd: "KEYS session:*" },
    { label: "Wishlists", value: analytics?.totalWishlists, icon: "ph-heart", color: "#f56565", cmd: "KEYS wishlist:*" },
    { label: "Trending Items", value: trending.length, icon: "ph-fire", color: "#9f7aea", cmd: "ZCARD trending" },
  ];

  const getStock = (p) => p.inventory?.quantity ?? p.stock ?? 0;
  const getReserved = (p) => p.inventory?.reserved ?? 0;
  const getAvailable = (p) => getStock(p) - getReserved(p);

  const stockColor = (avail) => {
    if (avail > 20) return { color: "#276749", bg: "#c6f6d5", label: "Healthy" };
    if (avail >= 5) return { color: "#744210", bg: "#fefcbf", label: "Low" };
    return { color: "#742a2a", bg: "#fff5f5", label: "Critical" };
  };

  const CHART_COLORS = [TEAL, "#4299e1", "#48bb78", "#ed8936", "#9f7aea", "#f56565", "#b7791f", "#718096"];

  return (
    <>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <ColorInit color={true} />
      <ScrollToTop smooth color="#FA6400" />

      <HeaderTwo category={false} />
      <Breadcrumb title="Analytics" />

      <div style={{ background: "#f7fafc", minHeight: "60vh", padding: "40px 0 60px" }}>
        <div className="container" style={{ maxWidth: 1200 }}>

          {loading ? (
            <div style={{ textAlign: "center", padding: 80 }}>
              <Spinner />
              <div style={{ color: "#718096", marginTop: 16, fontSize: 15 }}>Loading analytics from Valkey…</div>
            </div>
          ) : (
            <>
              {/* ── Section 1: Key Metrics ──────────────────────────────────── */}
              <div style={{ marginBottom: 40 }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
                  <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a202c", margin: 0 }}>
                    <i className="ph-fill ph-chart-bar" style={{ color: VALKEY_GREEN, marginRight: 10 }} />
                    Key Metrics
                  </h2>
                  <ValkeyBadge cmd="JSON.GET / KEYS / ZCARD" />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
                  {metricCards.map(m => (
                    <div key={m.label} style={{
                      background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10,
                      boxShadow: "0 1px 6px rgba(0,0,0,0.05)", padding: "20px",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: "#718096", textTransform: "uppercase", letterSpacing: 0.5 }}>{m.label}</span>
                        <span style={{ fontSize: 22, color: m.color }}><i className={`ph-fill ${m.icon}`} /></span>
                      </div>
                      <div style={{ fontSize: 32, fontWeight: 700, color: m.color, lineHeight: 1 }}>{m.value ?? "—"}</div>
                      <div style={{
                        display: "inline-block", fontFamily: "monospace", fontSize: 9, fontWeight: 600,
                        color: VALKEY_GREEN, background: VALKEY_GREEN_BG, borderRadius: 4, padding: "2px 5px", marginTop: 8,
                      }}>{m.cmd}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Section 2: Trending Products ────────────────────────────── */}
              <div style={{ marginBottom: 40 }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
                  <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a202c", margin: 0 }}>
                    <i className="ph-fill ph-fire" style={{ color: "#ed8936", marginRight: 10 }} />
                    Trending Products
                  </h2>
                  <ValkeyBadge cmd="ZREVRANGE trending 0 9 WITHSCORES" />
                </div>
                <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                  {trending.length === 0 ? (
                    <div style={{ color: "#718096", textAlign: "center", padding: 32 }}>
                      No trending data yet. Products gain score as users view them.
                    </div>
                  ) : (
                    trending.slice(0, 10).map((p, i) => {
                      const pct = Math.round(((p.score || 1) / maxScore) * 100);
                      return (
                        <div key={p.productId || i} style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14, paddingBottom: 14, borderBottom: i < trending.length - 1 ? "1px solid #f0f4f8" : "none" }}>
                          <span style={{ width: 28, height: 28, background: i < 3 ? TEAL : "#e2e8f0", color: i < 3 ? "#fff" : "#718096", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                            {i + 1}
                          </span>
                          <img
                            src={getProductImage(p.name)}
                            alt={p.name}
                            style={{ width: 42, height: 42, borderRadius: 8, objectFit: "cover", border: "1px solid #e2e8f0", flexShrink: 0 }}
                            onError={e => { e.target.src = FALLBACK_IMAGE; }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, color: "#1a202c", fontSize: 14, marginBottom: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {p.name}
                            </div>
                            <div style={{ background: "#f0f4f8", borderRadius: 6, height: 10, overflow: "hidden" }}>
                              <div style={{
                                width: `${pct}%`, height: "100%", borderRadius: 6,
                                background: i === 0 ? TEAL : i === 1 ? "#4299e1" : i === 2 ? "#48bb78" : "#a0aec0",
                                transition: "width 0.8s ease",
                              }} />
                            </div>
                          </div>
                          <div style={{ textAlign: "right", flexShrink: 0 }}>
                            <div style={{ fontSize: 16, fontWeight: 700, color: TEAL }}>{p.score}</div>
                            <div style={{ fontSize: 10, color: "#a0aec0" }}>views</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* ── Section 3: Inventory Health ─────────────────────────────── */}
              <div style={{ marginBottom: 40 }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
                  <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a202c", margin: 0 }}>
                    <i className="ph-fill ph-warehouse" style={{ color: "#9f7aea", marginRight: 10 }} />
                    Inventory Health
                  </h2>
                  <ValkeyBadge cmd="JSON.GET product:* $.inventory" />
                </div>

                {/* Low stock alert */}
                {products.filter(p => getAvailable(p) < 5).length > 0 && (
                  <div style={{ background: "#fff5f5", border: "1px solid #fed7d7", borderRadius: 8, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10, color: "#c53030", fontSize: 13 }}>
                    <i className="ph-fill ph-warning" style={{ fontSize: 18 }} />
                    <strong>{products.filter(p => getAvailable(p) < 5).length} item(s) critically low</strong> — immediate restock recommended.
                  </div>
                )}

                <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr>
                        {["Product", "Category", "Total Stock", "Reserved", "Available", "Health"].map(h => (
                          <th key={h} style={{ textAlign: "left", padding: "10px 16px", background: "#f7fafc", color: "#4a5568", fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.4, borderBottom: "2px solid #e2e8f0" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {products.length === 0 && (
                        <tr><td colSpan={6} style={{ padding: 32, textAlign: "center", color: "#718096" }}>No products loaded.</td></tr>
                      )}
                      {products.map((p, i) => {
                        const avail = getAvailable(p);
                        const sc = stockColor(avail);
                        return (
                          <tr key={p.productId || p.id || i} style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                            <td style={{ padding: "10px 16px", borderBottom: "1px solid #f0f4f8", verticalAlign: "middle" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <img src={getProductImage(p.name)} alt={p.name}
                                  style={{ width: 36, height: 36, borderRadius: 6, objectFit: "cover", border: "1px solid #e2e8f0" }}
                                  onError={e => { e.target.src = FALLBACK_IMAGE; }} />
                                <span style={{ fontWeight: 600, color: "#1a202c" }}>{p.name}</span>
                              </div>
                            </td>
                            <td style={{ padding: "10px 16px", borderBottom: "1px solid #f0f4f8", color: "#718096", textTransform: "capitalize" }}>{p.category || "—"}</td>
                            <td style={{ padding: "10px 16px", borderBottom: "1px solid #f0f4f8", fontWeight: 600 }}>{getStock(p)}</td>
                            <td style={{ padding: "10px 16px", borderBottom: "1px solid #f0f4f8", color: "#718096" }}>{getReserved(p)}</td>
                            <td style={{ padding: "10px 16px", borderBottom: "1px solid #f0f4f8" }}>
                              <span style={{ fontWeight: 700, color: sc.color, background: sc.bg, borderRadius: 4, padding: "2px 8px", fontSize: 13 }}>{avail}</span>
                            </td>
                            <td style={{ padding: "10px 16px", borderBottom: "1px solid #f0f4f8" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{ width: 80, background: "#f0f4f8", borderRadius: 4, height: 8, overflow: "hidden" }}>
                                  <div style={{
                                    width: `${Math.min(100, (avail / 50) * 100)}%`,
                                    height: "100%", borderRadius: 4,
                                    background: avail > 20 ? "#48bb78" : avail >= 5 ? "#ed8936" : "#f56565",
                                    transition: "width 0.5s",
                                  }} />
                                </div>
                                <span style={{ fontSize: 11, fontWeight: 600, color: sc.color }}>{sc.label}</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ── Section 4: Feature Usage ────────────────────────────────── */}
              <div style={{ marginBottom: 40 }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
                  <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a202c", margin: 0 }}>
                    <i className="ph-fill ph-lightning" style={{ color: VALKEY_GREEN, marginRight: 10 }} />
                    Valkey Feature Usage
                  </h2>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
                  {VALKEY_FEATURES.map((f, i) => {
                    const counter = valkeyStats?.featureUsage?.[f.name] ?? valkeyStats?.ops?.[f.cmd] ?? "active";
                    return (
                      <div key={i} style={{
                        background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10,
                        padding: "18px 20px", boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
                        display: "flex", gap: 14, alignItems: "flex-start",
                      }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: f.color + "1a", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <i className={`ph-fill ${f.icon}`} style={{ fontSize: 20, color: f.color }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, color: "#1a202c", fontSize: 14, marginBottom: 3 }}>
                            {f.name}
                            <span style={{
                              marginLeft: 8, fontSize: 10, fontWeight: 600, padding: "2px 7px",
                              borderRadius: 20, background: VALKEY_GREEN_BG, color: VALKEY_GREEN,
                              verticalAlign: "middle",
                            }}>
                              {typeof counter === "number" ? counter.toLocaleString() : "✓ active"}
                            </span>
                          </div>
                          <div style={{ fontSize: 12, color: "#718096", marginBottom: 6, lineHeight: 1.4 }}>{f.description}</div>
                          <div style={{
                            display: "inline-block", fontFamily: "monospace", fontSize: 10, fontWeight: 600,
                            color: VALKEY_GREEN, background: VALKEY_GREEN_BG, borderRadius: 4, padding: "2px 6px",
                          }}>{f.cmd}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category Distribution chart */}
              {categories.length > 0 && (
                <div style={{ marginBottom: 40 }}>
                  <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a202c", margin: 0 }}>
                      <i className="ph-fill ph-chart-pie" style={{ color: "#ed8936", marginRight: 10 }} />
                      Category Distribution
                    </h2>
                  </div>
                  <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      {categories.map((c, i) => {
                        const count = c.count || c.productCount || 0;
                        const pct = Math.round((count / maxCatCount) * 100);
                        const color = CHART_COLORS[i % CHART_COLORS.length];
                        return (
                          <div key={i}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                              <span style={{ fontSize: 13, fontWeight: 600, color: "#2d3748", textTransform: "capitalize" }}>
                                {c.category || c.name}
                              </span>
                              <span style={{ fontSize: 12, color: "#718096" }}>{count} products</span>
                            </div>
                            <div style={{ background: "#f0f4f8", borderRadius: 6, height: 12, overflow: "hidden" }}>
                              <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 6, transition: "width 0.8s ease" }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Valkey connection info footer */}
              {valkeyStats && (
                <div style={{ background: "#1a202c", borderRadius: 10, padding: "20px 24px", display: "flex", gap: 32, alignItems: "center", flexWrap: "wrap" }}>
                  <div style={{ color: VALKEY_GREEN, fontWeight: 700, fontSize: 15 }}>⚡ Valkey Connection</div>
                  {[
                    { label: "Status", value: valkeyStats.status || "connected" },
                    { label: "Host", value: valkeyStats.host || "localhost:6379" },
                    { label: "Keys", value: valkeyStats.totalKeys ?? valkeyStats.keys ?? "—" },
                    { label: "Version", value: valkeyStats.version || "7.x" },
                  ].map(r => (
                    <div key={r.label}>
                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{r.label}</div>
                      <div style={{ color: "#fff", fontFamily: "monospace", fontSize: 13, marginTop: 2 }}>{String(r.value)}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <FooterTwo />
    </>
  );
}
