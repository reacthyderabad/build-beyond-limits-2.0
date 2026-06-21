import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useValkey } from "../context/ValkeyContext";

const TABS = [
  { id: "all", label: "All", categoryId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b" },
  { id: "mobile", label: "Smartphones", categoryId: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c" },
  { id: "headphone", label: "Headphones", categoryId: "category:0192d4e2-5d9e-7b3f-8a2c-4e6d1f9b0c5a" },
  { id: "laptop", label: "Laptops", categoryId: "category:0192d4e2-4c8d-7a2e-9f1b-3d5c7e8a0b4f" }
];

const TrendingOne = () => {
  const { addToCart, addToCompare, removeFromCompare, isInCompare } = useValkey();
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(null);
  const [toast, setToast] = useState(null);

  const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchTabProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/api/products?category=${activeTab.categoryId}&limit=12`);
        const data = await res.json();
        setProducts(data.products || data || []);
      } catch (err) {
        console.error("[TrendingOne] fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTabProducts();
  }, [activeTab, API]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const handleAddToCart = async (product) => {
    setAdding(product.id);
    const result = await addToCart(product);
    setAdding(null);
    if (result) setToast(`${product.name} added to cart!`);
  };

  const fmtPrice = (price) => {
    if (!price) return "₹0";
    const amt = typeof price === "object" ? price.amount : price;
    return `₹${Number(amt).toLocaleString("en-IN")}`;
  };

  return (
    <section className="trending-productss pt-80">
      {toast && (
        <div style={{
          position: "fixed", bottom: 90, right: 20, zIndex: 9999,
          background: "#00a86b", color: "#fff", borderRadius: 12,
          padding: "12px 20px", fontWeight: 600, fontSize: 14,
          boxShadow: "0 4px 20px rgba(0,168,107,0.4)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <i className="ph-fill ph-check-circle" style={{ fontSize: 18 }} />
          {toast}
        </div>
      )}

      <div className="container container-lg">
        <div className="border border-gray-100 p-24 rounded-16">
          <div className="section-heading mb-24">
            <div className="flex-between flex-wrap gap-8">
              <h5 className="mb-0">Trending Products</h5>
              <ul className="nav common-tab style-two nav-pills" role="tablist">
                {TABS.map((tab) => (
                  <li key={tab.id} className="nav-item" role="presentation">
                    <button
                      onClick={() => setActiveTab(tab)}
                      className={`nav-link ${activeTab.id === tab.id ? "active" : ""}`}
                      type="button"
                      role="tab"
                    >
                      {tab.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="tab-content">
            {loading ? (
              <div className="text-center py-60">
                <div className="spinner-border text-main-two-600" role="status" />
                <p className="mt-12 text-gray-500">Querying Valkey…</p>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-60">
                <i className="ph ph-laptop text-5xl text-gray-300 d-block mb-16" />
                <h6 className="text-gray-500">No products found in this category</h6>
              </div>
            ) : (
              <div className="row g-12">
                {products.map((product) => {
                  const qty = product.inventory?.quantity || 0;
                  const res = product.inventory?.reserved || 0;
                  const inStock = (qty - res) > 0;
                  const isAdding = adding === product.id;
                  const img = product.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop";
                  const inComp = isInCompare(product.id);

                  return (
                    <div key={product.id} className="col-xxl-3 col-xl-4 col-sm-6">
                      <div className="product-card h-100 p-16 border border-gray-100 hover-border-main-600 rounded-16 position-relative transition-2">
                        {/* Compare shuffle button */}
                        <button
                          onClick={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (inComp) {
                              await removeFromCompare(product.id);
                              setToast("Removed from comparison list");
                            } else {
                              const resCompare = await addToCompare(product);
                              if (resCompare && resCompare.error === "comparison_limit_reached") {
                                setToast(resCompare.message || "Comparison list full!");
                              } else {
                                setToast("Added to comparison list!");
                              }
                            }
                          }}
                          style={{
                            position: "absolute", top: 16, left: 16, zIndex: 2,
                            background: inComp ? "#e6f9f1" : "#f8f9fa",
                            border: `1px solid ${inComp ? "#00a86b" : "#e2e8f0"}`,
                            borderRadius: "50%", width: 32, height: 32,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            cursor: "pointer", transition: "all 0.2s",
                          }}
                          title="Add to Compare"
                        >
                          <i className="ph-fill ph-shuffle" style={{ color: inComp ? "#00a86b" : "#a0aec0", fontSize: 13 }} />
                        </button>

                        <Link
                          to={`/product/${encodeURIComponent(product.id)}`}
                          className="product-card__thumb flex-center rounded-8 bg-gray-50 position-relative p-24"
                        >
                          <img
                            src={img}
                            alt={product.name}
                            style={{ width: "100%", maxHeight: 160, objectFit: "contain", borderRadius: 8 }}
                            onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop"; }}
                          />
                        </Link>
                        <div className="product-card__content mt-16">
                          {product.price?.compareAt && (
                            <span className="text-success-600 bg-success-50 text-sm fw-medium py-4 px-8 rounded">
                              Sale Active
                            </span>
                          )}
                          <h6 className="title text-sm fw-semibold my-16">
                            <Link to={`/product/${encodeURIComponent(product.id)}`} className="link text-line-2">
                              {product.name}
                            </Link>
                          </h6>
                          <div className="flex-align gap-6">
                            <span className="text-xs fw-bold text-gray-600">{product.ratings?.average || 4.5}</span>
                            <span className="text-15 fw-bold text-warning-600 d-flex">
                              <i className="ph-fill ph-star" />
                            </span>
                            <span className="text-xs fw-bold text-gray-500">({(product.ratings?.count || 0).toLocaleString()})</span>
                          </div>
                          <span className="py-2 px-8 text-xs rounded-pill text-main-two-600 bg-main-two-50 mt-16 d-inline-block">
                            Fulfilled by Valkey
                          </span>
                          <div className="product-card__price mt-16 mb-20">
                            {product.price?.compareAt && (
                              <span className="text-gray-400 text-md fw-semibold text-decoration-line-through me-8">
                                {fmtPrice(product.price.compareAt)}
                              </span>
                            )}
                            <span className="text-heading text-md fw-semibold ">
                              {fmtPrice(product.price)}
                            </span>
                          </div>
                          <button
                            onClick={() => inStock && handleAddToCart(product)}
                            disabled={!inStock || isAdding}
                            className="product-card__cart btn bg-main-50 text-main-600 hover-bg-main-600 hover-text-white py-11 px-24 rounded-pill flex-align gap-8 w-100 justify-content-center"
                            style={{ border: "none", cursor: inStock ? "pointer" : "not-allowed", opacity: !inStock ? 0.5 : 1, fontSize: 12 }}
                          >
                            {isAdding ? "Adding…" : "Add To Cart"} <i className="ph ph-shopping-cart" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrendingOne;