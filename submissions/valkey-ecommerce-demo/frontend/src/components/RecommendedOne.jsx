import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useValkey } from "../context/ValkeyContext";

const TABS = [
  { id: "all", label: "All", categoryId: "category:grocery" },
  { id: "grocery", label: "Grocery", categoryId: "category:grocery" },
  { id: "fruits", label: "Fruits", categoryId: "category:vegetables-fruit" },
  { id: "juices", label: "Juices", categoryId: "category:beverages" },
  { id: "vegetables", label: "Vegetables", categoryId: "category:vegetables-fruit" },
  { id: "snacks", label: "Snacks", categoryId: "category:biscuits-snacks" },
  { id: "organic", label: "Organic Foods", categoryId: "category:grocery-staples" }
];

const RecommendedOne = () => {
  const { addToCart } = useValkey();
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
        console.error("[RecommendedOne] fetch error:", err);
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
    <section className="recommended">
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
        <div className="section-heading flex-between flex-wrap gap-16">
          <h5 className="mb-0">Recommended for you</h5>
          <ul className="nav common-tab nav-pills" role="tablist">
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

        <div className="tab-content">
          {loading ? (
            <div className="text-center py-60">
              <div className="spinner-border text-main-600" role="status" />
              <p className="mt-12 text-gray-500">Querying Valkey…</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-60">
              <i className="ph ph-shopping-cart text-5xl text-gray-300 d-block mb-16" />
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

                return (
                  <div key={product.id} className="col-xxl-2 col-lg-3 col-sm-4 col-6">
                    <div className="product-card h-100 p-8 border border-gray-100 hover-border-main-600 rounded-16 position-relative transition-2">
                      <Link
                        to={`/product/${encodeURIComponent(product.id)}`}
                        className="product-card__thumb flex-center"
                      >
                        <img
                          src={img}
                          alt={product.name}
                          style={{ width: "100%", maxHeight: 150, objectFit: "contain", borderRadius: 8 }}
                          onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop"; }}
                        />
                      </Link>
                      <div className="product-card__content p-sm-2">
                        <h6 className="title text-sm fw-semibold mt-12 mb-8">
                          <Link to={`/product/${encodeURIComponent(product.id)}`} className="link text-line-2">
                            {product.name}
                          </Link>
                        </h6>
                        <div className="flex-align gap-4">
                          <span className="text-main-600 text-md d-flex">
                            <i className="ph-fill ph-storefront" />
                          </span>
                          <span className="text-gray-500 text-xs">
                            By {product.brand}
                          </span>
                        </div>
                        <div className="product-card__content mt-12">
                          <div className="product-card__price mb-8">
                            <span className="text-heading text-md fw-semibold ">
                              {fmtPrice(product.price)}
                            </span>
                            {product.price?.compareAt && (
                              <span className="text-gray-400 text-md fw-semibold text-decoration-line-through ms-4">
                                {fmtPrice(product.price.compareAt)}
                              </span>
                            )}
                          </div>
                          <div className="flex-align gap-6">
                            <span className="text-xs fw-bold text-gray-600">{product.ratings?.average || 4.5}</span>
                            <span className="text-15 fw-bold text-warning-600 d-flex">
                              <i className="ph-fill ph-star" />
                            </span>
                            <span className="text-xs fw-bold text-gray-600">({(product.ratings?.count || 0).toLocaleString()})</span>
                          </div>
                          <button
                            onClick={() => inStock && handleAddToCart(product)}
                            disabled={!inStock || isAdding}
                            className="product-card__cart btn bg-main-50 text-main-600 hover-bg-main-600 hover-text-white py-11 px-24 rounded-pill flex-align gap-8 mt-24 w-100 justify-content-center"
                            style={{ border: "none", cursor: inStock ? "pointer" : "not-allowed", opacity: !inStock ? 0.5 : 1, fontSize: 12 }}
                          >
                            {isAdding ? "Adding…" : "Add To Cart"} <i className="ph ph-shopping-cart" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default RecommendedOne;