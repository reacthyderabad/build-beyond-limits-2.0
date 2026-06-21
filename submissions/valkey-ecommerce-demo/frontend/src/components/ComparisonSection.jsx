import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useValkey } from "../context/ValkeyContext";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const PRODUCT_IMAGES = {
  "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=200&h=200&fit=crop",
  "product:0192d4e6-3d5f-7b8c-9e0a-1b2c3d4e5f6a": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=200&h=200&fit=crop",
  "product:0192d4e6-4e6a-7c9d-8f1b-2c3d4e5f6a7b": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&h=200&fit=crop",
  "product:0192d4e6-5f7b-7d0e-8a2c-3d4e5f6a7b8c": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=200&h=200&fit=crop",
  "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200&h=200&fit=crop",
  "product:0192d4e6-7b9d-7f2a-8c4e-5f6a7b8c9d0e": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=200&h=200&fit=crop",
  "product:0192d5a1-1111-7a1b-8c1d-1e2f3a4b5c6d": "https://images.unsplash.com/photo-1694819488591-a43907d1c5cc?w=200&h=200&fit=crop",
  "product:0192d5a1-2222-7b2c-9d2e-2f3a4b5c6d7e": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=200&h=200&fit=crop",
  "product:0192d5a1-3333-7c3d-0e3f-3a4b5c6d7e8f": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=200&h=200&fit=crop",
  "product:0192d5a1-4444-7d4e-1f4a-4b5c6d7e8f9a": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop",
  "product:0192d5a1-5555-7e5f-2a5b-5c6d7e8f9a0b": "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=200&h=200&fit=crop",
  "product:0192d5a1-9999-7c9d-6e9f-9a0b1c2d3e4f": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200&h=200&fit=crop",
};

function VBadge({ cmd }) {
  return (
    <span style={{ fontSize: 9, fontFamily: "monospace", background: "#e6f9f1", color: "#00a86b", borderRadius: 3, padding: "1px 5px", fontWeight: 700 }}>
      ⚡ {cmd}
    </span>
  );
}

const COMPARE_ROWS = [
  { label: "Brand", key: "brand" },
  { label: "Price", key: "price", render: p => `₹${Number(p?.amount || p || 0).toLocaleString("en-IN")}` },
  { label: "Rating", key: "ratings", render: r => r ? `${r.average} ★ (${r.count?.toLocaleString()})` : "—" },
  { label: "Category", key: "categoryId", render: c => c?.split(":")[0] || c },
  { label: "Stock", key: "inventory", render: inv => inv ? `${inv.quantity - inv.reserved} available` : "—" },
  { label: "Description", key: "shortDescription" },
];

export default function ComparisonSection() {
  const {
    userId,
    addToCart,
    compare,
    addToCompare,
    removeFromCompare,
    clearCompare,
    refreshCompare
  } = useValkey();

  const products = compare.items || [];
  const [loading, setLoading] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [showPicker, setShowPicker] = useState(false);
  const [toast, setToast] = useState(null);

  // AI comparison state
  const [aiResponse, setAiResponse] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [aiPoweredBy, setAiPoweredBy] = useState(null);

  const fetchAllProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/products`);
      const data = await res.json();
      setAllProducts(data.products || data || []);
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    refreshCompare();
    fetchAllProducts();
  }, [refreshCompare, fetchAllProducts]);

  const handleAdd = async (productId) => {
    const prod = allProducts.find(p => p.id === productId);
    if (prod) {
      const res = await addToCompare(prod);
      if (res && res.error === "comparison_limit_reached") {
        setToast(res.message || "Comparison list full!");
        setTimeout(() => setToast(null), 2500);
      }
    }
    setShowPicker(false);
  };

  const handleRemove = async (productId) => {
    await removeFromCompare(productId);
  };

  const handleClear = async () => {
    await clearCompare();
  };

  const handleAddToCart = async (product) => {
    await addToCart(product);
    setToast(`${product.name} added to cart!`);
    setTimeout(() => setToast(null), 2500);
  };

  const handleAICompare = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiResponse(null);
    setAiPoweredBy(null);
    try {
      const res = await fetch(`${API}/api/comparison/ai-compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (data && data.success) {
        setAiResponse(data.comparison);
        setAiPoweredBy(data.poweredBy || "Smart Analysis Engine");
      } else {
        setAiError(data?.error || "Failed to generate AI comparison");
      }
    } catch (e) {
      setAiError(e.message);
    } finally {
      setAiLoading(false);
    }
  };

  const getImg = (p) => PRODUCT_IMAGES[p.id] || p.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop";

  const notInComparison = allProducts.filter(p => !products.some(cp => cp.id === p.id));

  return (
    <section className="py-80">
      {toast && (
        <div style={{ position: "fixed", bottom: 90, right: 20, zIndex: 9999, background: "#00a86b", color: "#fff", borderRadius: 12, padding: "12px 20px", fontWeight: 600, fontSize: 14, boxShadow: "0 4px 20px rgba(0,168,107,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
          <i className="ph-fill ph-check-circle" style={{ fontSize: 18 }} /> {toast}
        </div>
      )}

      <div className="container container-lg">
        <div className="d-flex align-items-center justify-content-between mb-32 flex-wrap gap-12">
          <div>
            <h4 className="fw-bold mb-4">Product Comparison</h4>
            <VBadge cmd={`SMEMBERS compare:${userId}`} />
            <span className="ms-8 text-xs text-gray-500">— stored in Valkey SET (max 4 products)</span>
          </div>
          <div className="d-flex gap-8">
            {products.length < 4 && (
              <button onClick={() => setShowPicker(!showPicker)} className="btn btn-main rounded-pill px-20 py-10 d-flex align-items-center gap-8">
                <i className="ph ph-plus" /> Add Product
              </button>
            )}
            {products.length > 0 && (
              <button onClick={handleClear} className="btn btn-outline-danger rounded-pill px-20 py-10">
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Product picker dropdown */}
        {showPicker && (
          <div className="border border-gray-100 rounded-16 p-20 mb-24" style={{ background: "#f8f9fa" }}>
            <p className="fw-semibold mb-12 text-sm">Select a product to compare:</p>
            <div className="row g-8">
              {notInComparison.map(p => (
                <div key={p.id} className="col-md-4 col-lg-3">
                  <button onClick={() => handleAdd(p.id)} className="w-100 border border-gray-100 rounded-12 p-12 bg-white hover-border-main-600 text-start transition-2" style={{ cursor: "pointer" }}>
                    <div className="d-flex align-items-center gap-8">
                      <img src={getImg(p)} alt={p.name} style={{ width: 40, height: 40, objectFit: "contain", borderRadius: 6 }} onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop"; }} />
                      <div>
                        <p className="fw-semibold text-xs mb-0 text-line-1">{p.name}</p>
                        <p className="text-xs text-gray-500 mb-0">₹{Number(p.price?.amount || 0).toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-60"><div className="spinner-border text-main-600" /></div>
        ) : products.length === 0 ? (
          <div className="text-center py-80">
            <i className="ph ph-arrows-left-right text-6xl text-gray-200 d-block mb-16" />
            <h5 className="text-gray-500 mb-8">No products to compare</h5>
            <p className="text-gray-400 text-sm mb-24">Add up to 4 products to compare their specs side by side.</p>
            <Link to="/shop" className="btn btn-main rounded-pill px-32">Browse Products</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table" style={{ minWidth: 600 }}>
              <thead>
                <tr>
                  <th style={{ width: 140, background: "#f8f9fa", fontWeight: 700, padding: "16px 20px", fontSize: 13 }}>Feature</th>
                  {products.map(p => (
                    <th key={p.id} style={{ background: "#f8f9fa", padding: "16px 20px", textAlign: "center", fontWeight: 600 }}>
                      <div className="position-relative">
                        <button onClick={() => handleRemove(p.id)} style={{ position: "absolute", top: -8, right: -8, background: "#e53e3e", color: "#fff", border: "none", borderRadius: "50%", width: 20, height: 20, fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
                        <img src={getImg(p)} alt={p.name} style={{ width: 80, height: 80, objectFit: "contain", borderRadius: 8, display: "block", margin: "0 auto 8px" }} onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=80&h=80&fit=crop"; }} />
                        <Link to={`/product/${encodeURIComponent(p.id)}`} className="text-sm fw-semibold text-gray-900 hover-text-main-600 text-line-2">{p.name}</Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map(row => (
                  <tr key={row.key} className="border-bottom border-gray-100">
                    <td style={{ padding: "14px 20px", fontWeight: 600, fontSize: 13, color: "#4a5568", background: "#fafafa" }}>{row.label}</td>
                    {products.map(p => {
                      const val = p[row.key];
                      const display = row.render ? row.render(val) : (val || "—");
                      return (
                        <td key={p.id} style={{ padding: "14px 20px", textAlign: "center", fontSize: 13 }}>
                          {display}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td style={{ padding: "14px 20px", fontWeight: 600, fontSize: 13, background: "#fafafa" }}>Action</td>
                  {products.map(p => (
                    <td key={p.id} style={{ padding: "14px 20px", textAlign: "center" }}>
                      <button onClick={() => handleAddToCart(p)} className="btn btn-main rounded-pill px-16 py-8 text-xs d-inline-flex align-items-center gap-6">
                        <i className="ph ph-shopping-cart" /> Add to Cart
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {products.length >= 2 && (
          <div className="mt-40 text-center">
            <button
              onClick={handleAICompare}
              disabled={aiLoading}
              className="btn rounded-pill px-32 py-16 text-white fw-bold d-inline-flex align-items-center gap-8 shadow-sm transition-2 hover-scale"
              style={{
                background: "linear-gradient(135deg, #7F5AF0 0%, #A78BFA 100%)",
                border: "none",
                fontSize: 15,
                transition: "all 0.2s ease-in-out",
              }}
            >
              {aiLoading ? (
                <>
                  <div className="spinner-border spinner-border-sm text-white" role="status" style={{ width: 16, height: 16 }} />
                  Analyzing with Breeth AI...
                </>
              ) : (
                <>
                  <i className="ph-fill ph-sparkle" style={{ fontSize: 18 }} />
                  Compare with Breeth AI
                </>
              )}
            </button>
          </div>
        )}

        {/* AI Comparison Results Section */}
        {(aiLoading || aiResponse || aiError) && (
          <div
            className="mt-32 border border-gray-100 rounded-16 p-24 shadow-sm"
            style={{
              background: "linear-gradient(180deg, #FAF8FF 0%, #FFF 100%)",
              borderLeft: "5px solid #7F5AF0",
              animation: "fadeIn 0.5s ease-in-out",
            }}
          >
            <div className="d-flex align-items-center gap-10 mb-16">
              <div
                className="flex-center rounded-circle text-white"
                style={{
                  width: 32,
                  height: 32,
                  background: "linear-gradient(135deg, #7F5AF0 0%, #A78BFA 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <i className="ph-fill ph-cpu" style={{ fontSize: 16 }} />
              </div>
              <h5 className="fw-bold mb-0 text-heading" style={{ color: "#4C1D95" }}>
                {aiPoweredBy === "Breeth AI" ? "Breeth AI — Side-by-Side Analysis" : "Smart Analysis — Powered by Valkey Data"}
              </h5>
              {aiPoweredBy && (
                <span style={{ fontSize: 10, background: aiPoweredBy === "Breeth AI" ? "#7F5AF0" : "#00a86b", color: "#fff", borderRadius: 4, padding: "2px 8px", fontWeight: 700, marginLeft: 8 }}>
                  {aiPoweredBy}
                </span>
              )}
            </div>

            {aiLoading && (
              <div className="py-40 text-center">
                <div className="spinner-border text-main-600 mb-16" style={{ color: "#7F5AF0" }} />
                <p className="text-gray-500 text-sm">Evaluating price points, consumer ratings, and feature lists...</p>
              </div>
            )}

            {aiError && (
              <div className="alert alert-danger rounded-12 p-16 text-sm mb-0">
                <i className="ph ph-warning-circle me-6" />
                {aiError}
              </div>
            )}

            {aiResponse && (
              <div className="ai-comparison-result" style={{ fontSize: 14, lineHeight: 1.75 }}>
                {aiResponse.split("\n").map((line, i) => {
                  // ## Heading
                  if (line.startsWith("## ")) {
                    return (
                      <h6 key={i} style={{ fontWeight: 700, color: "#4C1D95", marginTop: 18, marginBottom: 6, fontSize: 14 }}>
                        {line.replace(/^## /, "")}
                      </h6>
                    );
                  }
                  // Bullet point
                  if (line.startsWith("- ")) {
                    const content = line.replace(/^- /, "");
                    return (
                      <div key={i} style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                        <span style={{ color: "#7F5AF0", flexShrink: 0 }}>•</span>
                        <span dangerouslySetInnerHTML={{ __html: content.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }} />
                      </div>
                    );
                  }
                  // 🥇 / 💡 recommendation lines
                  if (line.startsWith("🥇") || line.startsWith("💡")) {
                    return (
                      <p key={i} style={{ marginBottom: 4 }}
                        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }} />
                    );
                  }
                  // Empty line → spacer
                  if (line.trim() === "") return <div key={i} style={{ height: 6 }} />;
                  // Regular paragraph
                  return (
                    <p key={i} style={{ marginBottom: 4 }}
                      dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }} />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Valkey info */}
        <div className="border border-main-100 rounded-12 p-16 mt-24" style={{ background: "#f0fff8" }}>
          <p className="text-xs fw-bold text-main-600 mb-4">⚡ Comparison stored in Valkey SET</p>
          <p className="text-xs text-gray-600 mb-0">
            Key: <code>compare:{userId}</code> · <code>SADD</code> (add) · <code>SREM</code> (remove) · <code>SMEMBERS</code> (list) · Max 4 items enforced by <code>SCARD</code>
          </p>
        </div>
      </div>
    </section>
  );
}
