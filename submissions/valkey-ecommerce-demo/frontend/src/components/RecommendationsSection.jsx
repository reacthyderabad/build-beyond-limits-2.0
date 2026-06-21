import React, { useEffect, useState, useCallback } from "react";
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

export default function RecommendationsSection() {
  const { userId, addToCart } = useValkey();
  const [recs, setRecs] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("foryou");
  const [toast, setToast] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, trendRes] = await Promise.all([
        fetch(`${API}/api/ai/recommendations/${encodeURIComponent(userId)}`),
        fetch(`${API}/api/ai/trending`),
      ]);
      const recData = await recRes.json();
      const trendData = await trendRes.json();
      setRecs(recData.recommendations || []);
      setTrending(trendData.trending || []);
    } catch (e) { console.error("[Recs]", e); }
    setLoading(false);
  }, [userId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Real-time: refresh every 30s
  useEffect(() => {
    const t = setInterval(fetchData, 30000);
    return () => clearInterval(t);
  }, [fetchData]);

  const handleCart = async (product) => {
    await addToCart({ id: product.id || product.productId, name: product.name, price: product.price });
    setToast(`${product.name} added!`);
    setTimeout(() => setToast(null), 2000);
  };

  const getImg = (p) => PRODUCT_IMAGES[p.id || p.productId] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop";
  const fmtPrice = (p) => `₹${Number(typeof p === "object" ? p?.amount : p || 0).toLocaleString("en-IN")}`;

  const displayProducts = activeTab === "foryou" ? recs : trending;

  return (
    <section className="py-60" style={{ background: "#f8f9fa" }}>
      {toast && (
        <div style={{ position: "fixed", bottom: 90, right: 20, zIndex: 9999, background: "#00a86b", color: "#fff", borderRadius: 12, padding: "12px 20px", fontWeight: 600, fontSize: 14, boxShadow: "0 4px 20px rgba(0,168,107,0.4)" }}>
          <i className="ph-fill ph-check-circle me-8" />{toast}
        </div>
      )}

      <div className="container container-lg">
        <div className="d-flex align-items-center justify-content-between mb-24 flex-wrap gap-12">
          <div>
            <h5 className="fw-bold mb-4">
              {activeTab === "foryou" ? "Recommended For You" : "🔥 Trending Now"}
            </h5>
            <span style={{ fontSize: 10, background: "#e6f9f1", color: "#00a86b", borderRadius: 3, padding: "1px 6px", fontFamily: "monospace", fontWeight: 700 }}>
              ⚡ {activeTab === "foryou" ? "ZREVRANGE user_affinity:" + userId.slice(0, 12) + "…" : "ZREVRANGE trending:global:24h"}
            </span>
          </div>
          <div className="d-flex gap-4">
            {[
              { key: "foryou", label: "For You", icon: "ph-user" },
              { key: "trending", label: "Trending", icon: "ph-trend-up" },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`btn rounded-pill px-16 py-8 text-sm d-flex align-items-center gap-6 ${activeTab === tab.key ? "btn-main" : "btn-outline-secondary"}`}
              >
                <i className={`ph ${tab.icon}`} /> {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="d-flex gap-16 overflow-x-auto pb-12">
            {[...Array(5)].map((_, i) => (
              <div key={i} style={{ minWidth: 200, height: 280, background: "#e2e8f0", borderRadius: 16, animation: "pulse 1.5s infinite", flexShrink: 0 }} />
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="text-center py-40">
            <i className="ph ph-star text-4xl text-gray-300 d-block mb-12" />
            <p className="text-gray-500 text-sm">Browse products to get personalized recommendations.</p>
            <Link to="/shop" className="btn btn-main rounded-pill px-24 mt-8">Browse Shop</Link>
          </div>
        ) : (
          <div className="d-flex gap-16 overflow-x-auto pb-12" style={{ scrollbarWidth: "thin" }}>
            {displayProducts.map((product, i) => {
              const img = getImg(product);
              const score = product.score;
              return (
                <div key={i} className="border border-gray-100 bg-white rounded-16 p-16 hover-border-main-600 transition-2" style={{ minWidth: 200, maxWidth: 220, flexShrink: 0 }}>
                  <Link to={`/product/${encodeURIComponent(product.id || product.productId)}`}>
                    <img src={img} alt={product.name} style={{ width: "100%", height: 140, objectFit: "contain", borderRadius: 8, marginBottom: 12 }} onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop"; }} />
                  </Link>
                  <Link to={`/product/${encodeURIComponent(product.id || product.productId)}`} className="fw-semibold text-sm text-gray-900 hover-text-main-600 text-line-2 d-block mb-6">{product.name}</Link>
                  <p className="fw-bold text-main-600 mb-8">{fmtPrice(product.price)}</p>
                  {score && (
                    <div className="mb-8">
                      <span style={{ fontSize: 10, background: "#fef3c7", color: "#92400e", borderRadius: 3, padding: "1px 5px", fontWeight: 600 }}>
                        score: {Number(score).toFixed(0)}
                      </span>
                    </div>
                  )}
                  <button onClick={() => handleCart(product)} className="btn btn-main rounded-pill w-100 py-8 text-xs d-flex align-items-center justify-content-center gap-6">
                    <i className="ph ph-shopping-cart" /> Add to Cart
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
