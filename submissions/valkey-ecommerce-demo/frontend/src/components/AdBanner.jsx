import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useValkey } from "../context/ValkeyContext";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const PRODUCT_IMAGES = {
  "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=100&h=100&fit=crop",
  "product:0192d4e6-3d5f-7b8c-9e0a-1b2c3d4e5f6a": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=100&h=100&fit=crop",
  "product:0192d4e6-4e6a-7c9d-8f1b-2c3d4e5f6a7b": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&h=100&fit=crop",
  "product:0192d4e6-5f7b-7d0e-8a2c-3d4e5f6a7b8c": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=100&h=100&fit=crop",
  "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=100&h=100&fit=crop",
  "product:0192d4e6-7b9d-7f2a-8c4e-5f6a7b8c9d0e": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=100&h=100&fit=crop",
  "product:0192d5a1-1111-7a1b-8c1d-1e2f3a4b5c6d": "https://images.unsplash.com/photo-1694819488591-a43907d1c5cc?w=100&h=100&fit=crop",
  "product:0192d5a1-2222-7b2c-9d2e-2f3a4b5c6d7e": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=100&h=100&fit=crop",
  "product:0192d5a1-3333-7c3d-0e3f-3a4b5c6d7e8f": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=100&h=100&fit=crop",
  "product:0192d5a1-4444-7d4e-1f4a-4b5c6d7e8f9a": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop",
  "product:0192d5a1-5555-7e5f-2a5b-5c6d7e8f9a0b": "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=100&h=100&fit=crop",
  "product:0192d5a1-9999-7c9d-6e9f-9a0b1c2d3e4f": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=100&h=100&fit=crop",
};

const GRADIENT_ADS = [
  { gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", icon: "ph-percent", label: "VALKEY10", text: "10% OFF orders over ₹5,000", sub: "Use code VALKEY10 at checkout" },
  { gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", icon: "ph-lightning", label: "NEW", text: "New Arrivals — Just Dropped", sub: "18 products now in stock" },
  { gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)", icon: "ph-trend-up", label: "HOT", text: "Trending Right Now", sub: "Powered by Valkey Sorted Set" },
];

export default function AdBanner({ variant = "horizontal" }) {
  const { userId } = useValkey();
  const [ads, setAds] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [tRes, bRes] = await Promise.all([
          fetch(`${API}/api/ads/targeted?userId=${encodeURIComponent(userId)}`),
          fetch(`${API}/api/ads/banner`),
        ]);
        const tData = await tRes.json();
        const bData = await bRes.json();
        setAds(tData.ads || []);
        setBanners(bData.banners || []);
      } catch (e) { console.error("[AdBanner]", e); }
      setLoading(false);
    };
    load();
  }, [userId]);

  if (dismissed || loading) return null;

  if (variant === "targeted" && ads.length > 0) {
    return (
      <div className="py-24">
        <div className="container container-lg">
          <div className="d-flex align-items-center justify-content-between mb-16">
            <div className="d-flex align-items-center gap-10">
              <span className="fw-bold text-gray-900 text-sm">Recommended for You</span>
              <span style={{ fontSize: 10, background: "#e6f9f1", color: "#00a86b", borderRadius: 3, padding: "1px 6px", fontFamily: "monospace", fontWeight: 700 }}>
                ⚡ ZREVRANGE user_affinity
              </span>
            </div>
            <button onClick={() => setDismissed(true)} style={{ background: "none", border: "none", color: "#a0aec0", cursor: "pointer", fontSize: 18 }}>×</button>
          </div>
          <div className="row g-12">
            {ads.slice(0, 4).map((ad, i) => {
              const img = PRODUCT_IMAGES[ad.productId] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop";
              return (
                <div key={i} className="col-md-3 col-6">
                  <Link to={`/product/${encodeURIComponent(ad.productId)}`} className="d-flex align-items-center gap-12 border border-gray-100 rounded-12 p-12 bg-white hover-border-main-600 transition-2" style={{ textDecoration: "none" }}>
                    <img src={img} alt={ad.name} style={{ width: 56, height: 56, objectFit: "contain", borderRadius: 8, flexShrink: 0 }} onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop"; }} />
                    <div style={{ overflow: "hidden" }}>
                      <p className="fw-semibold text-xs text-gray-900 mb-2 text-line-1">{ad.name}</p>
                      <p className="text-xs text-main-600 fw-bold mb-0">₹{Number(ad.price || 0).toLocaleString("en-IN")}</p>
                      <p className="text-xs text-gray-400 mb-0" style={{ fontSize: 10 }}>{ad.targetReason}</p>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-24">
      <div className="container container-lg">
        <div className="row g-16">
          {GRADIENT_ADS.map((ad, i) => (
            <div key={i} className="col-lg-4">
              <div className="rounded-16 p-24 text-white position-relative overflow-hidden" style={{ background: ad.gradient, minHeight: 100 }}>
                <div className="d-flex align-items-center gap-12">
                  <i className={`ph-fill ${ad.icon} text-3xl`} />
                  <div>
                    <span style={{ fontSize: 10, background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "2px 8px", fontWeight: 700, marginBottom: 4, display: "inline-block" }}>{ad.label}</span>
                    <p className="fw-bold mb-2" style={{ fontSize: 15 }}>{ad.text}</p>
                    <p className="mb-0" style={{ fontSize: 12, opacity: 0.85 }}>{ad.sub}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-end">
          <span style={{ fontSize: 10, color: "#a0aec0" }}>Ads powered by Valkey user_affinity · ZINCRBY</span>
        </div>
      </div>
    </div>
  );
}
