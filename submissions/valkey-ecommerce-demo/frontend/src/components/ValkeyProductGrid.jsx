import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useValkey } from "../context/ValkeyContext";

const PRODUCT_IMAGES = {
  "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-3d5f-7b8c-9e0a-1b2c3d4e5f6a": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-4e6a-7c9d-8f1b-2c3d4e5f6a7b": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-5f7b-7d0e-8a2c-3d4e5f6a7b8c": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-7b9d-7f2a-8c4e-5f6a7b8c9d0e": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop&auto=format",
};

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=400&fit=crop&auto=format",
];

function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div style={{
      position: "fixed", bottom: 90, right: 20, zIndex: 9999,
      background: "#00a86b", color: "#fff", borderRadius: 12,
      padding: "12px 20px", fontWeight: 600, fontSize: 14,
      boxShadow: "0 4px 20px rgba(0,168,107,0.4)",
      display: "flex", alignItems: "center", gap: 8,
      animation: "slideUp 0.3s ease",
    }}>
      <i className="ph-fill ph-check-circle" style={{ fontSize: 18 }} />
      {message}
    </div>
  );
}

const ValkeyProductGrid = ({ categoryId }) => {
  const { addToCart, loading, addToCompare, removeFromCompare, isInCompare } = useValkey();
  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [toast, setToast] = useState(null);
  const [adding, setAdding] = useState(null);

  const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

  const fetchProducts = useCallback(async () => {
    try {
      const endpoint = categoryId ? `/api/products?category=${categoryId}` : "/api/products";
      const res = await fetch(`${API}${endpoint}`);
      const data = await res.json();
      setProducts(data.products || data || []);
    } catch (err) {
      console.error("[ValkeyProductGrid] fetch error:", err);
    } finally {
      setFetching(false);
    }
  }, [API, categoryId]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleAddToCart = async (product) => {
    setAdding(product.id);
    const result = await addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      images: product.images,
    });
    setAdding(null);
    if (result) {
      setToast(`${product.name} added to cart!`);
    }
  };

  const getImage = (product) =>
    PRODUCT_IMAGES[product.id] ||
    product.images?.[0]?.url ||
    FALLBACK_IMAGES[0];

  const formatPrice = (price) => {
    if (!price) return "₹0";
    const amt = typeof price === "object" ? price.amount : price;
    return `₹${Number(amt).toLocaleString("en-IN")}`;
  };

  const getStars = (rating) => {
    const r = parseFloat(rating) || 4.5;
    return Array.from({ length: 5 }, (_, i) => (
      <i key={i} className={`ph-fill ph-star${i < Math.floor(r) ? "" : " text-gray-300"}`} />
    ));
  };

  if (fetching) {
    return (
      <div className="product mt-24">
        <div className="container container-lg">
          <div className="section-heading">
            <h5 className="mb-0">
              <span style={{ color: "#00a86b" }}>⚡</span> Products from Valkey
              <small className="text-muted ms-2" style={{ fontSize: 12, fontWeight: 400 }}>JSON.GET · live data</small>
            </h5>
          </div>
          <div className="row g-12">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="col-xxl-2 col-lg-3 col-sm-4 col-6">
                <div className="product-card px-8 py-16 border border-gray-100 rounded-16" style={{ minHeight: 260, background: "#f8f9fa", animation: "pulse 1.5s infinite" }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="product mt-24">
        <div className="container container-lg">
          <div className="section-heading">
            <div className="flex-between flex-wrap gap-8">
              <h5 className="mb-0">
                <span style={{ color: "#00a86b" }}>⚡</span> Products from Valkey
                <span style={{
                  marginLeft: 10, fontSize: 11, fontWeight: 600,
                  background: "#e6f9f1", color: "#00a86b",
                  padding: "2px 8px", borderRadius: 20, verticalAlign: "middle",
                }}>
                  JSON.GET · live
                </span>
              </h5>
              <Link to="/shop" className="text-sm text-main-600 fw-medium">View All →</Link>
            </div>
          </div>

          <div className="row gy-4 g-12">
            {products.map((product, idx) => {
              const img = getImage(product);
              const price = formatPrice(product.price);
              const oldPrice = product.price?.compareAt
                ? formatPrice({ amount: product.price.compareAt })
                : null;
              const rating = product.ratings?.average || 4.5;
              const ratingCount = product.ratings?.count || 0;
              const inStock = (product.inventory?.quantity || 0) - (product.inventory?.reserved || 0) > 0;
              const isAdding = adding === product.id;

              return (
                <div key={product.id || idx} className="col-xxl-2 col-lg-3 col-sm-4 col-6">
                  <div className="product-card px-8 py-16 border border-gray-100 hover-border-main-600 rounded-16 position-relative transition-2 h-100">
                    {/* Compare shuffle button */}
                    <button
                      onClick={async (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const inComp = isInCompare(product.id);
                        if (inComp) {
                          await removeFromCompare(product.id);
                          setToast("Removed from comparison list");
                        } else {
                          const res = await addToCompare(product);
                          if (res && res.error === "comparison_limit_reached") {
                            setToast(res.message || "Comparison list full!");
                          } else {
                            setToast("Added to comparison list!");
                          }
                        }
                      }}
                      style={{
                        position: "absolute", top: 16, left: 16, zIndex: 2,
                        background: isInCompare(product.id) ? "#e6f9f1" : "#f8f9fa",
                        border: `1px solid ${isInCompare(product.id) ? "#00a86b" : "#e2e8f0"}`,
                        borderRadius: "50%", width: 32, height: 32,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", transition: "all 0.2s",
                      }}
                      title="Add to Compare"
                    >
                      <i className="ph-fill ph-shuffle" style={{ color: isInCompare(product.id) ? "#00a86b" : "#a0aec0", fontSize: 13 }} />
                    </button>

                    {/* Add to Cart button */}
                    <button
                      onClick={() => inStock && handleAddToCart(product)}
                      disabled={!inStock || isAdding || loading}
                      className="product-card__cart btn bg-main-50 text-main-600 hover-bg-main-600 hover-text-white py-11 px-24 rounded-pill flex-align gap-8 position-absolute inset-block-start-0 inset-inline-end-0 me-16 mt-16"
                      style={{
                        border: "none", cursor: inStock ? "pointer" : "not-allowed",
                        opacity: !inStock ? 0.5 : 1,
                        fontSize: 12,
                      }}
                    >
                      {isAdding ? (
                        <>Adding… <i className="ph ph-spinner" /></>
                      ) : inStock ? (
                        <>Add <i className="ph ph-shopping-cart" /></>
                      ) : (
                        "Out of Stock"
                      )}
                    </button>

                    {/* Product image */}
                    <Link to={`/product/${encodeURIComponent(product.id)}`} className="product-card__thumb flex-center">
                      <img
                        src={img}
                        alt={product.name}
                        style={{ width: "100%", maxHeight: 160, objectFit: "contain", borderRadius: 8 }}
                        onError={(e) => {
                          e.target.src = FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
                        }}
                      />
                    </Link>

                    <div className="product-card__content mt-12">
                      {/* Price */}
                      <div className="product-card__price mb-8">
                        {oldPrice && (
                          <span className="text-gray-400 text-md fw-semibold text-decoration-line-through d-block">
                            {oldPrice}
                          </span>
                        )}
                        <span className="text-heading text-md fw-semibold">
                          {price}
                        </span>
                      </div>

                      {/* Rating */}
                      <div className="flex-align gap-4 mb-8">
                        <span className="text-xs fw-bold text-gray-600">{rating}</span>
                        <span className="text-13 fw-bold text-warning-600 d-flex gap-1">
                          {getStars(rating)}
                        </span>
                        <span className="text-xs text-gray-500">({ratingCount.toLocaleString()})</span>
                      </div>

                      {/* Name */}
                      <h6 className="title text-sm fw-semibold mb-6">
                        <Link to={`/product/${encodeURIComponent(product.id)}`} className="link text-line-2">
                          {product.name}
                        </Link>
                      </h6>

                      {/* Brand */}
                      <div className="flex-align gap-4 mb-8">
                        <span className="text-main-600 text-md d-flex">
                          <i className="ph-fill ph-storefront" />
                        </span>
                        <span className="text-gray-500 text-xs">By {product.brand}</span>
                      </div>

                      {/* Valkey badge */}
                      <div style={{
                        fontSize: 10, color: "#00a86b", background: "#e6f9f1",
                        borderRadius: 4, padding: "2px 6px", display: "inline-block",
                        fontFamily: "monospace", fontWeight: 600,
                      }}>
                        ⚡ HSET cart:{"{userId}"}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </>
  );
};

export default ValkeyProductGrid;
