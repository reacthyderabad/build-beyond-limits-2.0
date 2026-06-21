import React, { useState, useEffect, useCallback } from "react";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";
const ADMIN_TOKEN = "admin-valkey-demo";

const PRODUCT_IMAGES = {
  "Galaxy Ultra Pro": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=60&h=60&fit=crop",
  "Dell XPS 15": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=60&h=60&fit=crop",
  "Nike Air Max": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=60&h=60&fit=crop",
  "Instant Pot": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=60&h=60&fit=crop",
  "Sony WF-1000XM5": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=60&h=60&fit=crop",
  "Adidas Yoga Mat": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=60&h=60&fit=crop",
  "iPhone 15 Pro": "https://images.unsplash.com/photo-1694819488591-a43907d1c5cc?w=60&h=60&fit=crop",
  "MacBook Air M3": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=60&h=60&fit=crop",
  "OnePlus 12": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=60&h=60&fit=crop",
  "Bose QC45": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=60&h=60&fit=crop",
  "Apple Watch": "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=60&h=60&fit=crop",
  "Dyson V11": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=60&h=60&fit=crop",
  "Levi's Jeans": "https://images.unsplash.com/photo-1542272604-787c3835535d?w=60&h=60&fit=crop",
  "Ray-Ban": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=60&h=60&fit=crop",
  "JBL Charge 5": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=60&h=60&fit=crop",
  "HP Spectre": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=60&h=60&fit=crop",
  "Fitbit": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=60&h=60&fit=crop",
  "iRobot Roomba": "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=60&h=60&fit=crop",
};

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop";

function getProductImage(name) {
  if (!name) return FALLBACK_IMAGE;
  for (const key of Object.keys(PRODUCT_IMAGES)) {
    if (name.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(name.toLowerCase())) {
      return PRODUCT_IMAGES[key];
    }
  }
  return FALLBACK_IMAGE;
}

// ── Styles ──────────────────────────────────────────────────────────────────

const SIDEBAR_W = 240;
const TEAL = "#38b2ac";
const DARK = "#1a202c";
const VALKEY_GREEN = "#00a86b";
const VALKEY_GREEN_BG = "#e6f9f1";

const styles = {
  layout: { display: "flex", minHeight: "100vh", fontFamily: "'Inter', 'Segoe UI', sans-serif", background: "#f7fafc" },
  sidebar: {
    width: SIDEBAR_W, minWidth: SIDEBAR_W, background: DARK, color: "#fff",
    display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0,
    height: "100vh", overflowY: "auto", zIndex: 100,
  },
  sidebarLogo: {
    padding: "24px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)",
    fontSize: 20, fontWeight: 700, letterSpacing: -0.5, color: TEAL,
  },
  sidebarNav: { padding: "12px 0", flex: 1 },
  navItem: (active) => ({
    display: "flex", alignItems: "center", gap: 10, padding: "10px 20px",
    cursor: "pointer", color: active ? "#fff" : "rgba(255,255,255,0.6)",
    background: active ? TEAL : "transparent",
    borderLeft: active ? `3px solid #fff` : "3px solid transparent",
    fontSize: 14, fontWeight: active ? 600 : 400,
    transition: "all 0.15s",
    userSelect: "none",
  }),
  sidebarFooter: {
    padding: "16px 20px", borderTop: "1px solid rgba(255,255,255,0.08)",
    fontSize: 11, color: "rgba(255,255,255,0.35)", lineHeight: 1.5,
  },
  main: { marginLeft: SIDEBAR_W, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" },
  header: {
    background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "16px 28px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
  },
  headerTitle: { fontSize: 20, fontWeight: 700, color: "#1a202c", margin: 0 },
  headerSub: { fontSize: 12, color: "#718096", marginTop: 2 },
  content: { padding: "28px", flex: 1 },
  card: {
    background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10,
    boxShadow: "0 1px 6px rgba(0,0,0,0.05)", padding: "20px",
  },
  statCard: {
    background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10,
    boxShadow: "0 1px 6px rgba(0,0,0,0.05)", padding: "20px 24px",
    display: "flex", flexDirection: "column", gap: 8,
  },
  statValue: { fontSize: 32, fontWeight: 700, color: "#1a202c", lineHeight: 1 },
  statLabel: { fontSize: 13, color: "#718096", fontWeight: 500 },
  valkeyBadge: {
    display: "inline-block", fontFamily: "monospace", fontSize: 10, fontWeight: 600,
    color: VALKEY_GREEN, background: VALKEY_GREEN_BG, borderRadius: 4,
    padding: "2px 6px", marginTop: 4,
  },
  badge: (color, bg) => ({
    display: "inline-block", fontSize: 11, fontWeight: 600, borderRadius: 4,
    padding: "2px 8px", color, background: bg,
  }),
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: {
    textAlign: "left", padding: "10px 14px", background: "#f7fafc",
    color: "#4a5568", fontWeight: 600, fontSize: 12, textTransform: "uppercase",
    letterSpacing: 0.4, borderBottom: "2px solid #e2e8f0",
  },
  td: { padding: "10px 14px", borderBottom: "1px solid #f0f4f8", color: "#2d3748", verticalAlign: "middle" },
  btn: (color = TEAL, outline = false) => ({
    background: outline ? "transparent" : color, color: outline ? color : "#fff",
    border: `1px solid ${color}`, borderRadius: 6, padding: "5px 14px",
    fontSize: 12, fontWeight: 600, cursor: "pointer",
    display: "inline-flex", alignItems: "center", gap: 5,
    transition: "all 0.15s",
  }),
  input: {
    border: "1px solid #e2e8f0", borderRadius: 6, padding: "5px 10px",
    fontSize: 13, color: "#2d3748", outline: "none", width: "80px",
  },
  spinner: {
    display: "inline-block", width: 18, height: 18, border: "2px solid #e2e8f0",
    borderTopColor: TEAL, borderRadius: "50%", animation: "spin 0.7s linear infinite",
  },
  alertBanner: {
    background: "#fff5f5", border: "1px solid #fed7d7", borderRadius: 8,
    padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10,
    color: "#c53030", fontSize: 13, fontWeight: 500,
  },
  modalOverlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  modal: {
    background: "#fff", borderRadius: 12, padding: "28px 32px", width: 480,
    maxWidth: "95vw", boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function Spinner() {
  return <div style={styles.spinner} />;
}

function ValkeyBadge({ cmd }) {
  return <span style={styles.valkeyBadge}>{cmd}</span>;
}

function adminFetch(path, options = {}) {
  return fetch(`${API}${path}`, {
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": ADMIN_TOKEN,
      ...(options.headers || {}),
    },
    ...options,
  }).then(r => r.json()).catch(err => { console.error(err); return null; });
}

// ── Tab: Dashboard ────────────────────────────────────────────────────────────

const STAT_DEFS = [
  { key: "totalProducts", label: "Total Products", icon: "ph-package", color: "#4299e1", cmd: "KEYS product:*" },
  { key: "activeUsers", label: "Active Users", icon: "ph-users", color: "#48bb78", cmd: "SMEMBERS active_users" },
  { key: "activeCarts", label: "Active Carts", icon: "ph-shopping-cart", color: "#ed8936", cmd: "KEYS cart:*" },
  { key: "estimatedRevenue", label: "Est. Revenue", icon: "ph-currency-dollar", color: "#9f7aea", cmd: "ZRANGE trending 0 -1 WITHSCORES", format: v => `$${Number(v || 0).toFixed(2)}` },
  { key: "lowStockItems", label: "Low Stock Items", icon: "ph-warning", color: "#f56565", cmd: "JSON.GET product:* $.inventory" },
  { key: "activeSessions", label: "Active Sessions", icon: "ph-lightning", color: "#38b2ac", cmd: "KEYS session:*" },
];

function DashboardTab() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      adminFetch("/api/admin/stats"),
      adminFetch("/api/analytics"),
    ]).then(([s, a]) => {
      setStats(s);
      setAnalytics(a);
      setLoading(false);
    });
  }, []);

  const merged = {
    totalProducts: stats?.totalProducts ?? analytics?.totalProducts ?? "—",
    activeUsers: stats?.activeUsers ?? analytics?.activeUsers ?? "—",
    activeCarts: stats?.activeCarts ?? analytics?.activeCarts ?? "—",
    estimatedRevenue: stats?.estimatedRevenue ?? analytics?.estimatedRevenue ?? 0,
    lowStockItems: stats?.lowStockItems ?? analytics?.lowStockItems ?? "—",
    activeSessions: stats?.activeSessions ?? analytics?.activeSessions ?? "—",
  };

  return (
    <div>
      <h5 style={{ fontWeight: 700, marginBottom: 20, color: "#1a202c" }}>Dashboard Overview</h5>
      {loading ? (
        <div className="d-flex align-items-center gap-3"><Spinner /><span style={{ color: "#718096" }}>Loading stats…</span></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
          {STAT_DEFS.map(def => {
            const raw = merged[def.key];
            const value = def.format ? def.format(raw) : (raw ?? "—");
            return (
              <div key={def.key} style={styles.statCard}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={styles.statLabel}>{def.label}</span>
                  <span style={{ fontSize: 22, color: def.color }}><i className={`ph-fill ${def.icon}`} /></span>
                </div>
                <div style={{ ...styles.statValue, color: def.color }}>{value}</div>
                <ValkeyBadge cmd={def.cmd} />
              </div>
            );
          })}
        </div>
      )}

      {analytics?.trendingProducts?.length > 0 && (
        <div style={{ ...styles.card, marginTop: 24 }}>
          <h6 style={{ fontWeight: 700, marginBottom: 14, color: "#1a202c" }}>
            <i className="ph-fill ph-fire" style={{ color: "#ed8936", marginRight: 6 }} />
            Trending Products
            <ValkeyBadge cmd="ZREVRANGE trending 0 4 WITHSCORES" />
          </h6>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {analytics.trendingProducts.slice(0, 5).map((p, i) => {
              const maxScore = analytics.trendingProducts[0]?.score || 1;
              const pct = Math.round(((p.score || 1) / maxScore) * 100);
              return (
                <div key={p.productId || i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 20, color: "#718096", fontSize: 12, fontWeight: 700 }}>#{i + 1}</span>
                  <span style={{ flex: 1, fontSize: 13, color: "#2d3748", fontWeight: 500 }}>{p.name}</span>
                  <div style={{ width: 140, background: "#f0f4f8", borderRadius: 6, overflow: "hidden", height: 8 }}>
                    <div style={{ width: `${pct}%`, background: TEAL, height: "100%", borderRadius: 6 }} />
                  </div>
                  <span style={{ fontSize: 12, color: "#718096", width: 40, textAlign: "right" }}>{p.score}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tab: Products ─────────────────────────────────────────────────────────────

function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editRow, setEditRow] = useState(null);
  const [editVals, setEditVals] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", brand: "", price: "", description: "", category: "electronics", stock: "" });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const data = await adminFetch("/api/products");
    setProducts(Array.isArray(data) ? data : (data?.products || []));
    setLoading(false);
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  function showToast(msg, ok = true) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 2500);
  }

  async function saveEdit(p) {
    setSaving(true);
    const productId = p.productId || p.id;
    await adminFetch(`/api/admin/inventory/${productId}`, {
      method: "PATCH",
      body: JSON.stringify({
        price: Number(editVals.price),
        quantity: Number(editVals.stock),
      }),
    });
    setSaving(false);
    setEditRow(null);
    showToast("Product updated");
    fetchProducts();
  }

  async function addProduct() {
    setSaving(true);
    await adminFetch("/api/products", {
      method: "POST",
      body: JSON.stringify({
        name: newProduct.name,
        brand: newProduct.brand,
        price: { amount: Number(newProduct.price), currency: "USD" },
        description: newProduct.description,
        category: newProduct.category,
        inventory: { quantity: Number(newProduct.stock), reserved: 0, warehouse: "WH-001" },
      }),
    });
    setSaving(false);
    setShowModal(false);
    setNewProduct({ name: "", brand: "", price: "", description: "", category: "electronics", stock: "" });
    showToast("Product added");
    fetchProducts();
  }

  const getPrice = (p) => {
    if (typeof p.price === "object") return p.price?.amount ?? 0;
    return p.price ?? 0;
  };
  const getStock = (p) => p.inventory?.quantity ?? p.stock ?? 0;
  const getStatus = (p) => getStock(p) > 20 ? "In Stock" : getStock(p) > 0 ? "Low Stock" : "Out of Stock";
  const getStatusColor = (p) => {
    const s = getStatus(p);
    if (s === "In Stock") return ["#276749", "#c6f6d5"];
    if (s === "Low Stock") return ["#744210", "#fefcbf"];
    return ["#742a2a", "#fff5f5"];
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h5 style={{ fontWeight: 700, color: "#1a202c", margin: 0 }}>Products</h5>
        <button style={styles.btn(TEAL)} onClick={() => setShowModal(true)}>
          <i className="ph ph-plus" /> Add Product
        </button>
      </div>

      {toast && (
        <div style={{ ...styles.alertBanner, background: toast.ok ? VALKEY_GREEN_BG : "#fff5f5", borderColor: toast.ok ? "#9ae6b4" : "#fed7d7", color: toast.ok ? "#276749" : "#c53030", marginBottom: 12 }}>
          <i className={`ph-fill ${toast.ok ? "ph-check-circle" : "ph-warning"}`} /> {toast.msg}
        </div>
      )}

      {loading ? (
        <div className="d-flex align-items-center gap-3"><Spinner /><span style={{ color: "#718096" }}>Loading products…</span></div>
      ) : (
        <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["Image", "Name / ID", "Brand", "Category", "Price", "Stock", "Status", "Actions"].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => {
                const productId = p.productId || p.id;
                const isEditing = editRow === productId;
                const [sc, sbg] = getStatusColor(p);
                return (
                  <tr key={productId || i} style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                    <td style={styles.td}>
                      <img src={getProductImage(p.name)} alt={p.name}
                        style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 6, border: "1px solid #e2e8f0" }}
                        onError={e => { e.target.src = FALLBACK_IMAGE; }} />
                    </td>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 600, color: "#1a202c" }}>{p.name}</div>
                      <div style={{ fontSize: 10, color: "#a0aec0", fontFamily: "monospace", marginTop: 2 }}>{productId}</div>
                    </td>
                    <td style={styles.td}>{p.brand || "—"}</td>
                    <td style={styles.td}><span style={{ textTransform: "capitalize" }}>{p.category || "—"}</span></td>
                    <td style={styles.td}>
                      {isEditing ? (
                        <input style={{ ...styles.input, width: 70 }} type="number" step="0.01"
                          value={editVals.price ?? getPrice(p)}
                          onChange={e => setEditVals(v => ({ ...v, price: e.target.value }))} />
                      ) : (
                        <span style={{ fontWeight: 600 }}>${Number(getPrice(p)).toFixed(2)}</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      {isEditing ? (
                        <input style={styles.input} type="number"
                          value={editVals.stock ?? getStock(p)}
                          onChange={e => setEditVals(v => ({ ...v, stock: e.target.value }))} />
                      ) : (
                        <span>{getStock(p)}</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <span style={styles.badge(sc, sbg)}>{getStatus(p)}</span>
                    </td>
                    <td style={styles.td}>
                      {isEditing ? (
                        <div style={{ display: "flex", gap: 6 }}>
                          <button style={styles.btn(TEAL)} onClick={() => saveEdit(p)} disabled={saving}>
                            {saving ? <Spinner /> : <><i className="ph ph-floppy-disk" /> Save</>}
                          </button>
                          <button style={styles.btn("#718096", true)} onClick={() => setEditRow(null)}>Cancel</button>
                        </div>
                      ) : (
                        <button style={styles.btn("#4299e1", true)} onClick={() => {
                          setEditRow(productId);
                          setEditVals({ price: getPrice(p), stock: getStock(p) });
                        }}>
                          <i className="ph ph-pencil" /> Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {products.length === 0 && (
            <div style={{ padding: 32, textAlign: "center", color: "#718096" }}>No products found.</div>
          )}
        </div>
      )}

      {/* Add Product Modal */}
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h5 style={{ fontWeight: 700, marginBottom: 20 }}>Add New Product</h5>
            {[
              { label: "Name", key: "name", type: "text" },
              { label: "Brand", key: "brand", type: "text" },
              { label: "Price (USD)", key: "price", type: "number" },
              { label: "Initial Stock", key: "stock", type: "number" },
            ].map(f => (
              <div key={f.key} className="mb-3">
                <label style={{ fontSize: 13, fontWeight: 600, color: "#4a5568", display: "block", marginBottom: 4 }}>{f.label}</label>
                <input type={f.type} className="form-control form-control-sm"
                  value={newProduct[f.key]}
                  onChange={e => setNewProduct(v => ({ ...v, [f.key]: e.target.value }))} />
              </div>
            ))}
            <div className="mb-3">
              <label style={{ fontSize: 13, fontWeight: 600, color: "#4a5568", display: "block", marginBottom: 4 }}>Category</label>
              <select className="form-select form-select-sm" value={newProduct.category}
                onChange={e => setNewProduct(v => ({ ...v, category: e.target.value }))}>
                {["electronics", "shoes", "kitchen", "audio", "fitness", "clothing", "appliances"].map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label style={{ fontSize: 13, fontWeight: 600, color: "#4a5568", display: "block", marginBottom: 4 }}>Description</label>
              <textarea className="form-control form-control-sm" rows={2}
                value={newProduct.description}
                onChange={e => setNewProduct(v => ({ ...v, description: e.target.value }))} />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
              <button style={styles.btn("#718096", true)} onClick={() => setShowModal(false)}>Cancel</button>
              <button style={styles.btn(TEAL)} onClick={addProduct} disabled={saving}>
                {saving ? <Spinner /> : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tab: Inventory ────────────────────────────────────────────────────────────

function InventoryTab() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stockEdits, setStockEdits] = useState({});
  const [saving, setSaving] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const data = await adminFetch("/api/products");
    setProducts(Array.isArray(data) ? data : (data?.products || []));
    setLoading(false);
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(null), 2500); }

  async function updateStock(p) {
    const productId = p.productId || p.id;
    const qty = Number(stockEdits[productId]);
    if (isNaN(qty)) return;
    setSaving(productId);
    await adminFetch(`/api/admin/inventory/${productId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity: qty }),
    });
    setSaving(null);
    showToast(`Stock updated for ${p.name}`);
    fetchProducts();
  }

  const getQty = (p) => p.inventory?.quantity ?? p.stock ?? 0;
  const getReserved = (p) => p.inventory?.reserved ?? 0;
  const getAvailable = (p) => getQty(p) - getReserved(p);
  const getWarehouse = (p) => p.inventory?.warehouse ?? "WH-001";

  const availColor = (avail) => {
    if (avail > 20) return ["#276749", "#c6f6d5"];
    if (avail >= 5) return ["#744210", "#fefcbf"];
    return ["#742a2a", "#fff5f5"];
  };

  const lowStockItems = products.filter(p => getAvailable(p) < 10);

  return (
    <div>
      <h5 style={{ fontWeight: 700, color: "#1a202c", marginBottom: 20 }}>Inventory Management</h5>

      {lowStockItems.length > 0 && (
        <div style={styles.alertBanner}>
          <i className="ph-fill ph-warning" style={{ fontSize: 18 }} />
          <strong>{lowStockItems.length} item{lowStockItems.length > 1 ? "s" : ""} with low stock</strong>
          ({lowStockItems.map(p => p.name).join(", ")}) — restock soon!
        </div>
      )}

      {toast && (
        <div style={{ ...styles.alertBanner, background: VALKEY_GREEN_BG, borderColor: "#9ae6b4", color: "#276749" }}>
          <i className="ph-fill ph-check-circle" /> {toast}
        </div>
      )}

      {loading ? (
        <div className="d-flex align-items-center gap-3"><Spinner /><span style={{ color: "#718096" }}>Loading inventory…</span></div>
      ) : (
        <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["Product", "Stock (Total)", "Reserved", "Available", "Warehouse", "Valkey Key", "Update Stock"].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => {
                const productId = p.productId || p.id;
                const avail = getAvailable(p);
                const [ac, abg] = availColor(avail);
                return (
                  <tr key={productId || i} style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: 10, color: "#a0aec0", fontFamily: "monospace" }}>{productId}</div>
                    </td>
                    <td style={styles.td}><strong>{getQty(p)}</strong></td>
                    <td style={styles.td}>{getReserved(p)}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge(ac, abg), fontWeight: 700 }}>{avail}</span>
                    </td>
                    <td style={styles.td}>{getWarehouse(p)}</td>
                    <td style={styles.td}>
                      <div style={styles.valkeyBadge}>{`JSON.GET ${productId || "product:?"}`}</div>
                      <div style={{ ...styles.valkeyBadge, marginTop: 3 }}>
                        {`JSON.NUMINCRBY ${productId || "product:?"} $.inventory.quantity`}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <input style={styles.input} type="number"
                          placeholder={String(getQty(p))}
                          value={stockEdits[productId] ?? ""}
                          onChange={e => setStockEdits(v => ({ ...v, [productId]: e.target.value }))} />
                        <button style={styles.btn(TEAL)} onClick={() => updateStock(p)} disabled={saving === productId}>
                          {saving === productId ? <Spinner /> : <><i className="ph ph-floppy-disk" /> Save</>}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Tab: Users ────────────────────────────────────────────────────────────────

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const data = await adminFetch("/api/admin/users");
    setUsers(Array.isArray(data) ? data : (data?.users || []));
    setLoading(false);
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  function showToast(msg, ok = true) { setToast({ msg, ok }); setTimeout(() => setToast(null), 2500); }

  async function deleteUser(userId) {
    if (!window.confirm(`Delete user ${userId}? This cannot be undone.`)) return;
    setDeleting(userId);
    await adminFetch(`/api/admin/users/${encodeURIComponent(userId)}`, { method: "DELETE" });
    setDeleting(null);
    showToast(`User ${userId} deleted`);
    fetchUsers();
  }

  const getStatus = (u) => u.sessionActive ? "active" : (u.lastSeen ? "idle" : "unknown");

  return (
    <div>
      <h5 style={{ fontWeight: 700, color: "#1a202c", marginBottom: 20 }}>Users</h5>

      {toast && (
        <div style={{ ...styles.alertBanner, background: toast.ok ? VALKEY_GREEN_BG : "#fff5f5", borderColor: toast.ok ? "#9ae6b4" : "#fed7d7", color: toast.ok ? "#276749" : "#c53030", marginBottom: 12 }}>
          <i className={`ph-fill ${toast.ok ? "ph-check-circle" : "ph-warning"}`} /> {toast.msg}
        </div>
      )}

      {loading ? (
        <div className="d-flex align-items-center gap-3"><Spinner /><span style={{ color: "#718096" }}>Loading users…</span></div>
      ) : (
        <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["Name", "Email / ID", "Role", "Joined", "Session", "Valkey Key", "Actions"].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr><td colSpan={7} style={{ ...styles.td, textAlign: "center", color: "#718096", padding: 32 }}>No users found.</td></tr>
              )}
              {users.map((u, i) => {
                const status = getStatus(u);
                const [sc, sbg] = status === "active" ? ["#276749", "#c6f6d5"] : ["#718096", "#edf2f7"];
                const joined = u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—";
                return (
                  <tr key={u.userId || u.id || i} style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                    <td style={styles.td}><strong>{u.name || u.displayName || "—"}</strong></td>
                    <td style={styles.td}>
                      <div>{u.email || "—"}</div>
                      <div style={{ fontSize: 10, color: "#a0aec0", fontFamily: "monospace" }}>{u.userId || u.id}</div>
                    </td>
                    <td style={styles.td}>{u.role || "user"}</td>
                    <td style={styles.td}>{joined}</td>
                    <td style={styles.td}><span style={styles.badge(sc, sbg)}>{status}</span></td>
                    <td style={styles.td}>
                      <div style={styles.valkeyBadge}>{`JSON.GET ${u.userId || u.id || "user:?"}`}</div>
                    </td>
                    <td style={styles.td}>
                      <button style={styles.btn("#f56565", true)} onClick={() => deleteUser(u.userId || u.id)} disabled={deleting === (u.userId || u.id)}>
                        {deleting === (u.userId || u.id) ? <Spinner /> : <><i className="ph ph-trash" /> Delete</>}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Tab: Orders/Carts ─────────────────────────────────────────────────────────

function OrdersTab() {
  const [carts, setCarts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    setLoading(true);
    adminFetch("/api/admin/orders").then(data => {
      setCarts(Array.isArray(data) ? data : (data?.carts || data?.orders || []));
      setLoading(false);
    });
  }, []);

  const truncateId = (id = "") => id.length > 16 ? id.slice(0, 8) + "…" + id.slice(-6) : id;

  return (
    <div>
      <h5 style={{ fontWeight: 700, color: "#1a202c", marginBottom: 20 }}>Active Carts / Orders</h5>
      {loading ? (
        <div className="d-flex align-items-center gap-3"><Spinner /><span style={{ color: "#718096" }}>Loading orders…</span></div>
      ) : (
        <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["User ID", "Items", "Est. Total", "Last Updated", "Valkey Key", ""].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {carts.length === 0 && (
                <tr><td colSpan={6} style={{ ...styles.td, textAlign: "center", color: "#718096", padding: 32 }}>No active carts.</td></tr>
              )}
              {carts.map((c, i) => {
                const userId = c.userId || c.user || "—";
                const items = c.items || [];
                const total = c.subtotal ?? c.total ?? items.reduce((acc, it) => acc + (it.price || 0) * (it.quantity || 1), 0);
                const updated = c.updatedAt ? new Date(c.updatedAt).toLocaleString() : "—";
                const cartKey = `cart:${userId}`;
                const isOpen = expanded === i;
                return (
                  <React.Fragment key={i}>
                    <tr style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                      <td style={styles.td}>
                        <span style={{ fontFamily: "monospace", fontSize: 12 }} title={userId}>{truncateId(userId)}</span>
                      </td>
                      <td style={styles.td}><strong>{c.itemCount ?? items.length}</strong></td>
                      <td style={styles.td}><strong>${Number(total).toFixed(2)}</strong></td>
                      <td style={styles.td}>{updated}</td>
                      <td style={styles.td}><div style={styles.valkeyBadge}>{cartKey}</div></td>
                      <td style={styles.td}>
                        {items.length > 0 && (
                          <button style={styles.btn(TEAL, true)} onClick={() => setExpanded(isOpen ? null : i)}>
                            <i className={`ph ph-caret-${isOpen ? "up" : "down"}`} />
                            {isOpen ? "Collapse" : "View Items"}
                          </button>
                        )}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr>
                        <td colSpan={6} style={{ padding: "0 14px 14px" }}>
                          <div style={{ background: "#f7fafc", borderRadius: 8, padding: 14 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: "#718096", marginBottom: 10 }}>Cart Items</div>
                            <table style={{ ...styles.table, fontSize: 12 }}>
                              <thead>
                                <tr>
                                  <th style={{ ...styles.th, fontSize: 11 }}>Product</th>
                                  <th style={{ ...styles.th, fontSize: 11 }}>Price</th>
                                  <th style={{ ...styles.th, fontSize: 11 }}>Qty</th>
                                  <th style={{ ...styles.th, fontSize: 11 }}>Subtotal</th>
                                </tr>
                              </thead>
                              <tbody>
                                {items.map((it, j) => (
                                  <tr key={j}>
                                    <td style={styles.td}>{it.name || it.productId}</td>
                                    <td style={styles.td}>${Number(it.price || 0).toFixed(2)}</td>
                                    <td style={styles.td}>{it.quantity || 1}</td>
                                    <td style={styles.td}>${(Number(it.price || 0) * (it.quantity || 1)).toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Tab: Analytics ────────────────────────────────────────────────────────────

function AnalyticsTab() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminFetch("/api/analytics").then(data => {
      setAnalytics(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="d-flex align-items-center gap-3"><Spinner /><span style={{ color: "#718096" }}>Loading analytics…</span></div>;
  if (!analytics) return <div style={{ color: "#718096" }}>No analytics data available.</div>;

  const trending = analytics.trendingProducts || [];
  const maxScore = trending[0]?.score || 1;
  const categories = analytics.categoryDistribution || analytics.categories || [];
  const maxCatCount = Math.max(...categories.map(c => c.count || c.productCount || 0), 1);

  return (
    <div>
      <h5 style={{ fontWeight: 700, color: "#1a202c", marginBottom: 20 }}>Analytics</h5>

      {/* Metrics row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Total Products", value: analytics.totalProducts, icon: "ph-package", color: "#4299e1" },
          { label: "Active Users", value: analytics.activeUsers, icon: "ph-users", color: "#48bb78" },
          { label: "Active Carts", value: analytics.activeCarts, icon: "ph-shopping-cart", color: "#ed8936" },
          { label: "Sessions", value: analytics.activeSessions, icon: "ph-lightning", color: "#38b2ac" },
          { label: "Wishlists", value: analytics.totalWishlists, icon: "ph-heart", color: "#f56565" },
          { label: "Trending Sets", value: trending.length, icon: "ph-fire", color: "#9f7aea" },
        ].map(m => (
          <div key={m.label} style={{ ...styles.statCard, padding: "14px 16px" }}>
            <span style={{ fontSize: 20, color: m.color }}><i className={`ph-fill ${m.icon}`} /></span>
            <div style={{ ...styles.statValue, fontSize: 24, color: m.color }}>{m.value ?? "—"}</div>
            <div style={styles.statLabel}>{m.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Trending products bar chart */}
        <div style={styles.card}>
          <div style={{ fontWeight: 700, marginBottom: 14, fontSize: 14 }}>
            <i className="ph-fill ph-fire" style={{ color: "#ed8936", marginRight: 6 }} />Trending Products
            <ValkeyBadge cmd="ZREVRANGE trending 0 9 WITHSCORES" />
          </div>
          {trending.slice(0, 10).map((p, i) => {
            const pct = Math.round(((p.score || 1) / maxScore) * 100);
            return (
              <div key={i} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: "#2d3748" }}>#{i + 1} {p.name}</span>
                  <span style={{ fontSize: 11, color: "#718096" }}>{p.score}</span>
                </div>
                <div style={{ background: "#f0f4f8", borderRadius: 4, height: 10, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, background: TEAL, height: "100%", borderRadius: 4, transition: "width 0.6s" }} />
                </div>
              </div>
            );
          })}
          {trending.length === 0 && <div style={{ color: "#718096", fontSize: 13 }}>No trending data yet.</div>}
        </div>

        {/* Category distribution */}
        <div style={styles.card}>
          <div style={{ fontWeight: 700, marginBottom: 14, fontSize: 14 }}>
            <i className="ph-fill ph-chart-bar" style={{ color: "#9f7aea", marginRight: 6 }} />Category Distribution
          </div>
          {categories.map((c, i) => {
            const count = c.count || c.productCount || 0;
            const pct = Math.round((count / maxCatCount) * 100);
            const colors = [TEAL, "#4299e1", "#48bb78", "#ed8936", "#9f7aea", "#f56565"];
            return (
              <div key={i} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: "#2d3748", textTransform: "capitalize" }}>{c.category || c.name}</span>
                  <span style={{ fontSize: 11, color: "#718096" }}>{count}</span>
                </div>
                <div style={{ background: "#f0f4f8", borderRadius: 4, height: 10, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, background: colors[i % colors.length], height: "100%", borderRadius: 4, transition: "width 0.6s" }} />
                </div>
              </div>
            );
          })}
          {categories.length === 0 && <div style={{ color: "#718096", fontSize: 13 }}>No category data.</div>}
        </div>
      </div>
    </div>
  );
}

// ── Tab: Settings ─────────────────────────────────────────────────────────────

function SettingsTab() {
  const [reseeding, setReseeding] = useState(false);
  const [reseedMsg, setReseedMsg] = useState(null);
  const [showToken, setShowToken] = useState(false);
  const [valkeyStats, setValkeyStats] = useState(null);

  useEffect(() => {
    adminFetch("/api/valkey-stats").then(d => setValkeyStats(d));
  }, []);

  async function reseedDatabase() {
    if (!window.confirm("Reseed the database? This will reset all demo data.")) return;
    setReseeding(true);
    const data = await adminFetch("/api/admin/reseed", { method: "POST" });
    setReseeding(false);
    setReseedMsg(data?.message || data?.status || "Database reseeded successfully.");
    setTimeout(() => setReseedMsg(null), 4000);
  }

  const masked = "admin-valkey-" + "*".repeat(4);

  return (
    <div>
      <h5 style={{ fontWeight: 700, color: "#1a202c", marginBottom: 20 }}>Settings</h5>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Admin Key */}
        <div style={styles.card}>
          <h6 style={{ fontWeight: 700, marginBottom: 14, color: "#2d3748" }}>
            <i className="ph-fill ph-key" style={{ color: TEAL, marginRight: 6 }} />Admin Authentication
          </h6>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: "#718096", fontWeight: 600, display: "block", marginBottom: 4 }}>Admin Token (Header)</label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <code style={{ background: "#f7fafc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "6px 12px", fontSize: 13, flex: 1 }}>
                {showToken ? `X-Admin-Token: ${ADMIN_TOKEN}` : `X-Admin-Token: ${masked}`}
              </code>
              <button style={styles.btn("#718096", true)} onClick={() => setShowToken(v => !v)}>
                <i className={`ph ph-eye${showToken ? "-slash" : ""}`} />
              </button>
            </div>
          </div>
          <div style={styles.valkeyBadge}>Used in all /api/admin/* requests</div>
        </div>

        {/* Valkey connection */}
        <div style={styles.card}>
          <h6 style={{ fontWeight: 700, marginBottom: 14, color: "#2d3748" }}>
            <i className="ph-fill ph-lightning" style={{ color: VALKEY_GREEN, marginRight: 6 }} />Valkey Connection
          </h6>
          {valkeyStats ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { label: "Status", value: valkeyStats.status || "connected" },
                { label: "Host", value: valkeyStats.host || "localhost" },
                { label: "Port", value: valkeyStats.port || "6379" },
                { label: "Version", value: valkeyStats.version || "7.x" },
                { label: "Keys", value: valkeyStats.totalKeys || valkeyStats.keys || "—" },
              ].map(row => (
                <div key={row.label} style={{ display: "flex", gap: 12, fontSize: 13 }}>
                  <span style={{ color: "#718096", minWidth: 80 }}>{row.label}</span>
                  <span style={{ color: "#1a202c", fontWeight: 500, fontFamily: typeof row.value === "number" ? "monospace" : undefined }}>
                    {String(row.value)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="d-flex align-items-center gap-2"><Spinner /><span style={{ color: "#718096", fontSize: 13 }}>Loading…</span></div>
          )}
        </div>

        {/* Database actions */}
        <div style={styles.card}>
          <h6 style={{ fontWeight: 700, marginBottom: 14, color: "#2d3748" }}>
            <i className="ph-fill ph-database" style={{ color: "#ed8936", marginRight: 6 }} />Database Actions
          </h6>
          {reseedMsg && (
            <div style={{ ...styles.alertBanner, background: VALKEY_GREEN_BG, borderColor: "#9ae6b4", color: "#276749", marginBottom: 12 }}>
              <i className="ph-fill ph-check-circle" /> {reseedMsg}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <button style={styles.btn("#ed8936")} onClick={reseedDatabase} disabled={reseeding}>
                {reseeding ? <Spinner /> : <><i className="ph ph-arrow-counter-clockwise" /> Reseed Database</>}
              </button>
              <div style={{ fontSize: 11, color: "#718096", marginTop: 6 }}>
                Calls POST /api/admin/reseed — reloads demo product catalog into Valkey.
              </div>
            </div>
          </div>
        </div>

        {/* Cache info */}
        <div style={styles.card}>
          <h6 style={{ fontWeight: 700, marginBottom: 14, color: "#2d3748" }}>
            <i className="ph-fill ph-trash" style={{ color: "#f56565", marginRight: 6 }} />Cache Management
          </h6>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 12, color: "#718096", marginBottom: 8 }}>To flush all cache keys, run in Valkey CLI:</div>
            <code style={{ display: "block", background: "#1a202c", color: "#68d391", borderRadius: 8, padding: "10px 14px", fontSize: 12, fontFamily: "monospace" }}>
              FLUSHDB
            </code>
          </div>
          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: 12, color: "#718096", marginBottom: 8 }}>To clear only product cache:</div>
            <code style={{ display: "block", background: "#1a202c", color: "#68d391", borderRadius: 8, padding: "10px 14px", fontSize: 12, fontFamily: "monospace" }}>
              {"DEL $(KEYS product:*)"}
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sidebar Nav config ────────────────────────────────────────────────────────

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: "ph-squares-four" },
  { id: "products", label: "Products", icon: "ph-package" },
  { id: "inventory", label: "Inventory", icon: "ph-warehouse" },
  { id: "users", label: "Users", icon: "ph-users" },
  { id: "orders", label: "Orders / Carts", icon: "ph-shopping-cart" },
  { id: "analytics", label: "Analytics", icon: "ph-chart-bar" },
  { id: "settings", label: "Settings", icon: "ph-gear" },
];

// ── Main AdminPage ─────────────────────────────────────────────────────────────

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("dashboard");

  const tabLabel = TABS.find(t => t.id === activeTab)?.label || "Dashboard";

  function renderTab() {
    switch (activeTab) {
      case "dashboard": return <DashboardTab />;
      case "products": return <ProductsTab />;
      case "inventory": return <InventoryTab />;
      case "users": return <UsersTab />;
      case "orders": return <OrdersTab />;
      case "analytics": return <AnalyticsTab />;
      case "settings": return <SettingsTab />;
      default: return <DashboardTab />;
    }
  }

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .admin-nav-item:hover { background: rgba(56,178,172,0.15) !important; color: #fff !important; }
      `}</style>
      <div style={styles.layout}>
        {/* Sidebar */}
        <aside style={styles.sidebar}>
          <div style={styles.sidebarLogo}>⚡ Valkey Admin</div>
          <nav style={styles.sidebarNav}>
            {TABS.map(tab => (
              <div key={tab.id}
                className="admin-nav-item"
                style={styles.navItem(activeTab === tab.id)}
                onClick={() => setActiveTab(tab.id)}>
                <i className={`ph-fill ${tab.icon}`} style={{ fontSize: 17 }} />
                {tab.label}
              </div>
            ))}
          </nav>
          <div style={styles.sidebarFooter}>
            <div style={{ fontFamily: "monospace", color: VALKEY_GREEN, fontSize: 10, marginBottom: 4 }}>⚡ Valkey Demo</div>
            <div>Powered by Valkey JSON + Search</div>
          </div>
        </aside>

        {/* Main area */}
        <main style={styles.main}>
          {/* Header */}
          <header style={styles.header}>
            <div>
              <h1 style={styles.headerTitle}>{tabLabel}</h1>
              <div style={styles.headerSub}>Valkey Admin Dashboard</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={styles.valkeyBadge}>⚡ Valkey-powered</span>
              <a href="/" style={{ ...styles.btn("#4299e1", true), textDecoration: "none" }}>
                <i className="ph ph-house" /> Store
              </a>
            </div>
          </header>

          {/* Tab content */}
          <div style={styles.content}>
            {renderTab()}
          </div>
        </main>
      </div>
    </>
  );
}
