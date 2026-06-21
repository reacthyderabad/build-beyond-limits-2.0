import React, { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useValkey } from "../context/ValkeyContext";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const PRODUCT_IMAGES = {
  "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-3d5f-7b8c-9e0a-1b2c3d4e5f6a": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-4e6a-7c9d-8f1b-2c3d4e5f6a7b": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-5f7b-7d0e-8a2c-3d4e5f6a7b8c": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop&auto=format",
  "product:0192d4e6-7b9d-7f2a-8c4e-5f6a7b8c9d0e": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop&auto=format",
};

const CATEGORIES = [
  { label: "All Products", value: "" },
  { label: "Smartphones", value: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c" },
  { label: "Laptops", value: "category:0192d4e2-4c8d-7a2e-9f1b-3d5c7e8a0b4f" },
  { label: "Audio", value: "category:0192d4e2-5d9e-7b3f-8a2c-4e6d1f9b0c5a" },
  { label: "Footwear", value: "category:0192d4e3-8c2d-7e5f-9b3a-0d4c6e7f1a2b" },
  { label: "Appliances", value: "category:0192d4e4-2b3c-7d4e-9f5a-6b7c8d9e0f1a" },
  { label: "Fitness", value: "category:0192d4e5-6f7a-7b8c-9d9e-0f1a2b3c4d5e" },
  { label: "Vegetables & Fruit", value: "category:vegetables-fruit" },
  { label: "Beverages", value: "category:beverages" },
  { label: "Meats & Seafood", value: "category:meats-seafood" },
  { label: "Breakfast & Dairy", value: "category:breakfast-dairy" },
  { label: "Frozen Foods", value: "category:frozen-foods" },
  { label: "Biscuits & Snacks", value: "category:biscuits-snacks" },
  { label: "Grocery & Staples", value: "category:grocery-staples" },
];

function ValkeyBadge({ cmd }) {
  return (
    <span style={{
      fontSize: 10, color: "#00a86b", background: "#e6f9f1",
      borderRadius: 4, padding: "2px 6px", fontFamily: "monospace",
      fontWeight: 700, display: "inline-block",
    }}>
      ⚡ {cmd}
    </span>
  );
}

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
    }}>
      <i className="ph-fill ph-check-circle" style={{ fontSize: 18 }} />
      {message}
    </div>
  );
}

const ValkeyShopSection = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    addToCompare,
    removeFromCompare,
    isInCompare,
  } = useValkey();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [sort, setSort] = useState("relevance");
  const [valkeyOp, setValkeyOp] = useState(null);
  const [total, setTotal] = useState(0);
  const [toast, setToast] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "");
    setSearchInput(searchParams.get("q") || "");
  }, [searchParams]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category) params.set("category", category);
      if (sort !== "relevance") params.set("sort", sort);

      const endpoint = q ? `/api/search?${params}` : `/api/products?${params}`;
      const res = await fetch(`${API}${endpoint}`);
      const data = await res.json();

      if (q) {
        // FT.SEARCH results
        const results = data.results || [];
        const enriched = await Promise.all(results.map(async (r) => {
          // results from search are partial; fetch full product for price/inventory
          try {
            const pr = await fetch(`${API}/api/products/${encodeURIComponent(r.id)}`);
            const pd = await pr.json();
            return pd.product || pd;
          } catch {
            return { id: r.id, name: r.name, brand: r.brand, price: { amount: parseFloat(r.price) || 0 } };
          }
        }));
        setProducts(enriched);
        setTotal(data.total || enriched.length);
        setValkeyOp(data.valkeyOp || `FT.SEARCH idx:products "${q}"`);
      } else {
        setProducts(data.products || data || []);
        setTotal((data.products || data || []).length);
        setValkeyOp(data.valkeyOp || "JSON.GET (all products)");
      }
    } catch (err) {
      console.error("[ValkeyShopSection]", err);
    } finally {
      setLoading(false);
    }
  }, [q, category, sort]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // Autocomplete
  useEffect(() => {
    if (!searchInput || searchInput.length < 2) { setSuggestions([]); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`${API}/api/search/suggest?q=${encodeURIComponent(searchInput)}`);
        const data = await res.json();
        setSuggestions(data.suggestions || []);
      } catch { setSuggestions([]); }
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchInput.trim()) params.set("q", searchInput.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    setSearchParams(params);
    setShowSuggestions(false);
  };

  const handleCartAdd = async (product) => {
    const result = await addToCart(product);
    if (result) setToast(`${product.name} added to cart!`);
  };

  const handleWishlist = async (product) => {
    const inWl = isInWishlist(product.id);
    if (inWl) {
      await removeFromWishlist(product.id);
      setToast("Removed from wishlist");
    } else {
      await addToWishlist(product);
      setToast("Added to wishlist!");
    }
  };

  const getImg = (product) =>
    PRODUCT_IMAGES[product.id] || product.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop";

  const fmtPrice = (p) => {
    const amt = typeof p === "object" ? p?.amount : p;
    return `₹${Number(amt || 0).toLocaleString("en-IN")}`;
  };

  return (
    <section className="shop py-80">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="container container-lg">
        {/* Search bar */}
        <div className="row mb-32">
          <div className="col-12">
            <div className="border border-gray-100 rounded-16 p-20" style={{ background: "#f8fffc" }}>
              <div className="d-flex align-items-center gap-8 mb-12">
                <span className="fw-bold text-gray-900">Search Products</span>
                {valkeyOp && <ValkeyBadge cmd={valkeyOp} />}
              </div>
              <form onSubmit={handleSearch} className="d-flex gap-12 flex-wrap position-relative">
                <div className="position-relative flex-grow-1">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={e => { setSearchInput(e.target.value); setShowSuggestions(true); }}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    placeholder="Search by name, brand, or category…"
                    className="common-input py-12 ps-16 pe-44 rounded-pill w-100"
                    style={{ border: "1.5px solid #e2e8f0" }}
                  />
                  {showSuggestions && suggestions.length > 0 && (
                    <div style={{
                      position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100,
                      background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8,
                      boxShadow: "0 4px 16px rgba(0,0,0,0.1)", marginTop: 4,
                    }}>
                      {suggestions.map((s, i) => (
                        <div
                          key={i}
                          className="px-16 py-10 hover-bg-main-50 cursor-pointer text-sm"
                          style={{ cursor: "pointer" }}
                          onMouseDown={() => {
                            setSearchInput(s);
                            setShowSuggestions(false);
                            const params = new URLSearchParams();
                            params.set("q", s);
                            setSearchParams(params);
                          }}
                        >
                          <i className="ph ph-magnifying-glass me-8 text-gray-400" />{s}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <select
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="common-input py-12 px-16 rounded-pill"
                  style={{ border: "1.5px solid #e2e8f0", minWidth: 160 }}
                >
                  {CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <select
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  className="common-input py-12 px-16 rounded-pill"
                  style={{ border: "1.5px solid #e2e8f0", minWidth: 140 }}
                >
                  <option value="relevance">Relevance</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
                <button type="submit" className="btn btn-main rounded-pill px-24 py-12 d-flex align-items-center gap-8">
                  <i className="ph ph-magnifying-glass" /> Search
                </button>
                {(q || category) && (
                  <button
                    type="button"
                    onClick={() => { setSearchInput(""); setSelectedCategory(""); setSearchParams({}); }}
                    className="btn btn-outline-secondary rounded-pill px-16 py-12"
                  >
                    Clear
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Results header */}
        <div className="d-flex align-items-center justify-content-between mb-24 flex-wrap gap-8">
          <div>
            <span className="text-gray-600 text-sm">
              {loading ? "Searching Valkey…" : `${total} product${total !== 1 ? "s" : ""} found`}
              {q && <strong className="ms-4">for "{q}"</strong>}
            </span>
            {valkeyOp && !loading && (
              <div className="mt-4"><ValkeyBadge cmd={valkeyOp} /></div>
            )}
          </div>
        </div>

        {/* Products grid */}
        {loading ? (
          <div className="text-center py-60">
            <div className="spinner-border text-main-600" role="status" />
            <p className="mt-12 text-gray-500">Querying Valkey…</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-60">
            <i className="ph ph-magnifying-glass text-5xl text-gray-300 d-block mb-16" />
            <h5 className="text-gray-500">No products found{q ? ` for "${q}"` : ""}</h5>
            <button onClick={() => { setSearchInput(""); setSearchParams({}); }} className="btn btn-main mt-16 rounded-pill px-24">
              Show All Products
            </button>
          </div>
        ) : (
          <div className="row gy-4 g-12">
            {products.map((product, idx) => {
              const img = getImg(product);
              const available = (product.inventory?.quantity || 0) - (product.inventory?.reserved || 0);
              const inWl = isInWishlist(product.id);

              return (
                <div key={product.id || idx} className="col-xxl-3 col-lg-4 col-sm-6">
                  <div className="product-card px-12 py-20 border border-gray-100 hover-border-main-600 rounded-16 position-relative transition-2 h-100">
                    {/* Wishlist heart */}
                    <button
                      onClick={() => handleWishlist(product)}
                      style={{
                        position: "absolute", top: 12, right: 12, zIndex: 2,
                        background: inWl ? "#fff0f0" : "#f8f9fa",
                        border: `1px solid ${inWl ? "#fc8181" : "#e2e8f0"}`,
                        borderRadius: "50%", width: 36, height: 36,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", transition: "all 0.2s",
                      }}
                    >
                      <i className={`ph${inWl ? "-fill" : ""} ph-heart`} style={{ color: inWl ? "#e53e3e" : "#a0aec0", fontSize: 16 }} />
                    </button>

                    {/* Compare shuffle button */}
                    <button
                      onClick={async () => {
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
                        position: "absolute", top: 54, right: 12, zIndex: 2,
                        background: isInCompare(product.id) ? "#e6f9f1" : "#f8f9fa",
                        border: `1px solid ${isInCompare(product.id) ? "#00a86b" : "#e2e8f0"}`,
                        borderRadius: "50%", width: 36, height: 36,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", transition: "all 0.2s",
                      }}
                      title="Add to Compare"
                    >
                      <i className="ph-fill ph-shuffle" style={{ color: isInCompare(product.id) ? "#00a86b" : "#a0aec0", fontSize: 16 }} />
                    </button>

                    {/* Product image — clicking goes to details */}
                    <Link to={`/product/${encodeURIComponent(product.id)}`} className="product-card__thumb flex-center d-block">
                      <img
                        src={img}
                        alt={product.name}
                        style={{ width: "100%", height: 200, objectFit: "contain", borderRadius: 8 }}
                        onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop"; }}
                      />
                    </Link>

                    <div className="product-card__content mt-16">
                      {/* Price */}
                      <div className="d-flex align-items-baseline gap-8 mb-6">
                        <span className="text-lg fw-bold text-heading">{fmtPrice(product.price)}</span>
                        {product.price?.compareAt && (
                          <span className="text-sm text-gray-400 text-decoration-line-through">{fmtPrice({ amount: product.price.compareAt })}</span>
                        )}
                      </div>

                      {/* Rating */}
                      {product.ratings && (
                        <div className="d-flex align-items-center gap-4 mb-8">
                          <span className="text-xs fw-bold text-gray-600">{product.ratings.average}</span>
                          <i className="ph-fill ph-star text-warning-600 text-sm" />
                          <span className="text-xs text-gray-400">({(product.ratings.count || 0).toLocaleString()})</span>
                        </div>
                      )}

                      {/* Name */}
                      <h6 className="title text-sm fw-semibold mb-4">
                        <Link to={`/product/${encodeURIComponent(product.id)}`} className="link text-line-2">
                          {product.name}
                        </Link>
                      </h6>

                      {/* Brand */}
                      <p className="text-xs text-gray-500 mb-12">By {product.brand}</p>

                      {/* Stock badge */}
                      <div className="mb-12">
                        <span style={{
                          fontSize: 11, fontWeight: 600,
                          color: available <= 0 ? "#e53e3e" : available <= 10 ? "#dd6b20" : "#38a169",
                          background: available <= 0 ? "#fff5f5" : available <= 10 ? "#fffaf0" : "#f0fff4",
                          padding: "2px 8px", borderRadius: 4,
                        }}>
                          {available <= 0 ? "Out of stock" : available <= 10 ? `Only ${available} left` : "In stock"}
                        </span>
                      </div>

                      {/* Add to Cart */}
                      <button
                        onClick={() => available > 0 && handleCartAdd(product)}
                        disabled={available <= 0}
                        className="btn bg-main-50 text-main-600 hover-bg-main-600 hover-text-white py-10 px-16 rounded-pill w-100 d-flex align-items-center justify-content-center gap-8"
                        style={{ border: "none", fontSize: 13, fontWeight: 600, opacity: available <= 0 ? 0.5 : 1 }}
                      >
                        <i className="ph ph-shopping-cart" />
                        Add to Cart
                        <ValkeyBadge cmd="HSET cart" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default ValkeyShopSection;
