import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Preloader from "../helper/Preloader";
import HeaderOne from "../components/HeaderOne";
import FooterOne from "../components/FooterOne";
import BottomFooter from "../components/BottomFooter";
import ScrollToTop from "react-scroll-to-top";
import ColorInit from "../helper/ColorInit";
import { useValkey } from "../context/ValkeyContext";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const PRODUCT_IMAGES = {
  "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&h=600&fit=crop&auto=format",
  "product:0192d4e6-3d5f-7b8c-9e0a-1b2c3d4e5f6a": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=600&fit=crop&auto=format",
  "product:0192d4e6-4e6a-7c9d-8f1b-2c3d4e5f6a7b": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop&auto=format",
  "product:0192d4e6-5f7b-7d0e-8a2c-3d4e5f6a7b8c": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&h=600&fit=crop&auto=format",
  "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&h=600&fit=crop&auto=format",
  "product:0192d4e6-7b9d-7f2a-8c4e-5f6a7b8c9d0e": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&h=600&fit=crop&auto=format",
};

function StarRating({ value }) {
  return (
    <span className="d-flex gap-4 align-items-center">
      {[1, 2, 3, 4, 5].map(i => (
        <i key={i} className={`ph-fill ph-star text-warning-600${i > Math.round(value) ? " opacity-25" : ""}`} />
      ))}
      <span className="ms-1 text-sm text-gray-600">({value})</span>
    </span>
  );
}

function ValkeyBadge({ cmd }) {
  return (
    <span style={{
      fontSize: 11, color: "#00a86b", background: "#e6f9f1",
      borderRadius: 4, padding: "2px 8px", fontFamily: "monospace",
      fontWeight: 700, display: "inline-block",
    }}>
      ⚡ {cmd}
    </span>
  );
}

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist, trackView } = useValkey();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [cartMsg, setCartMsg] = useState(null);
  const [wishMsg, setWishMsg] = useState(null);
  const [valkeyOp, setValkeyOp] = useState(null);

  useEffect(() => {
    if (!id) { navigate("/shop"); return; }
    setLoading(true);
    fetch(`${API}/api/products/${encodeURIComponent(id)}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setError("Product not found"); return; }
        setProduct(data.product || data);
        setValkeyOp(data.valkeyOp || `JSON.GET ${id}`);
        if (data.product?.categoryId) {
          trackView(id, data.product.categoryId);
        }
      })
      .catch(() => setError("Failed to load product"))
      .finally(() => setLoading(false));
  }, [id, navigate, trackView]);

  const handleAddToCart = async () => {
    if (!product) return;
    const result = await addToCart({ ...product, quantity });
    if (result) {
      setCartMsg("Added to cart!");
      setTimeout(() => setCartMsg(null), 2500);
    }
  };

  const handleWishlist = async () => {
    if (!product) return;
    const inWl = isInWishlist(product.id);
    if (inWl) {
      await removeFromWishlist(product.id);
      setWishMsg("Removed from wishlist");
    } else {
      await addToWishlist(product);
      setWishMsg("Added to wishlist!");
    }
    setTimeout(() => setWishMsg(null), 2500);
  };

  const available = product ? (product.inventory?.quantity || 0) - (product.inventory?.reserved || 0) : 0;
  const stockLabel = available <= 0 ? "Out of Stock" : available <= 10 ? `Only ${available} left!` : "In Stock";
  const stockColor = available <= 0 ? "#e53e3e" : available <= 10 ? "#dd6b20" : "#38a169";

  const img = product ? (PRODUCT_IMAGES[product.id] || product.images?.[0]?.url) : null;
  const inWl = product ? isInWishlist(product.id) : false;

  return (
    <>
      <Preloader />
      <ColorInit color={false} />
      <ScrollToTop smooth color="#299E60" />
      <HeaderOne />

      {/* Toast notifications */}
      {(cartMsg || wishMsg) && (
        <div style={{
          position: "fixed", bottom: 90, right: 20, zIndex: 99999,
          background: "#00a86b", color: "#fff", borderRadius: 12,
          padding: "12px 20px", fontWeight: 600, fontSize: 14,
          boxShadow: "0 4px 20px rgba(0,168,107,0.4)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <i className="ph-fill ph-check-circle" style={{ fontSize: 18 }} />
          {cartMsg || wishMsg}
        </div>
      )}

      <div className="py-80">
        <div className="container container-lg">
          {/* Breadcrumb */}
          <nav className="mb-24">
            <ol className="breadcrumb d-flex align-items-center gap-8">
              <li><Link to="/" className="text-gray-500 text-sm">Home</Link></li>
              <li className="text-gray-400 text-sm">/</li>
              <li><Link to="/shop" className="text-gray-500 text-sm">Shop</Link></li>
              <li className="text-gray-400 text-sm">/</li>
              <li className="text-gray-900 text-sm fw-semibold">{product?.name || "Product"}</li>
            </ol>
          </nav>

          {/* Valkey badge */}
          {valkeyOp && (
            <div className="mb-16">
              <ValkeyBadge cmd={valkeyOp} />
              <span className="ms-2 text-xs text-gray-500">— fetched from Valkey JSON</span>
            </div>
          )}

          {loading && (
            <div className="text-center py-80">
              <div className="spinner-border text-main-600" role="status" />
              <p className="mt-16 text-gray-500">Loading from Valkey JSON…</p>
            </div>
          )}

          {error && (
            <div className="text-center py-80">
              <i className="ph ph-warning text-5xl text-danger-600 d-block mb-16" />
              <p className="text-gray-600">{error}</p>
              <Link to="/shop" className="btn btn-main mt-16">Back to Shop</Link>
            </div>
          )}

          {product && !loading && (
            <div className="row g-32">
              {/* Product Image */}
              <div className="col-lg-5">
                <div className="border border-gray-100 rounded-16 p-24 text-center" style={{ background: "#f8f9fa" }}>
                  <img
                    src={img}
                    alt={product.name}
                    style={{ width: "100%", maxHeight: 420, objectFit: "contain", borderRadius: 12 }}
                    onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop"; }}
                  />
                </div>
              </div>

              {/* Product Info */}
              <div className="col-lg-7">
                {/* Category tag */}
                <span className="badge bg-main-50 text-main-600 rounded-pill px-12 py-6 text-xs fw-semibold mb-12 d-inline-block">
                  {product.brand}
                </span>

                <h2 className="fw-bold mb-12">{product.name}</h2>

                {/* Rating */}
                {product.ratings && (
                  <div className="d-flex align-items-center gap-12 mb-16">
                    <StarRating value={product.ratings.average} />
                    <span className="text-sm text-gray-500">{product.ratings.count?.toLocaleString()} reviews</span>
                  </div>
                )}

                {/* Price */}
                <div className="mb-24">
                  <span className="text-3xl fw-bold text-heading">
                    ₹{Number(product.price?.amount).toLocaleString("en-IN")}
                  </span>
                  {product.price?.compareAt && (
                    <span className="ms-12 text-xl text-gray-400 text-decoration-line-through">
                      ₹{Number(product.price.compareAt).toLocaleString("en-IN")}
                    </span>
                  )}
                  {product.price?.compareAt && (
                    <span className="ms-8 badge bg-danger-600 text-white rounded-pill text-xs">
                      {Math.round((1 - product.price.amount / product.price.compareAt) * 100)}% OFF
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-gray-600 mb-24 lh-lg">{product.description}</p>

                {/* Inventory status */}
                <div className="d-flex align-items-center gap-12 mb-24">
                  <span style={{ color: stockColor, fontWeight: 600, fontSize: 14 }}>
                    <i className={`ph-fill ${available > 0 ? "ph-check-circle" : "ph-x-circle"} me-4`} />
                    {stockLabel}
                  </span>
                  <ValkeyBadge cmd="JSON.GET $.inventory" />
                </div>

                {/* Attributes */}
                {product.attributes && Object.keys(product.attributes).length > 0 && (
                  <div className="mb-24">
                    <div className="row g-8">
                      {Object.entries(product.attributes).map(([k, v]) => (
                        <div key={k} className="col-auto">
                          <span className="border border-gray-100 rounded-8 px-12 py-6 text-xs text-gray-700">
                            <strong className="text-gray-900">{k}:</strong> {v}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity + Actions */}
                <div className="d-flex align-items-center gap-16 flex-wrap mb-24">
                  {/* Quantity picker */}
                  <div className="d-flex align-items-center border border-gray-200 rounded-pill overflow-hidden">
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="btn px-16 py-8 text-gray-600 hover-bg-main-50"
                      style={{ border: "none", background: "transparent" }}
                    >
                      <i className="ph ph-minus" />
                    </button>
                    <span className="px-16 fw-semibold" style={{ minWidth: 40, textAlign: "center" }}>{quantity}</span>
                    <button
                      onClick={() => setQuantity(q => Math.min(available, q + 1))}
                      className="btn px-16 py-8 text-gray-600 hover-bg-main-50"
                      style={{ border: "none", background: "transparent" }}
                    >
                      <i className="ph ph-plus" />
                    </button>
                  </div>

                  {/* Add to Cart */}
                  <button
                    onClick={handleAddToCart}
                    disabled={available <= 0}
                    className="btn btn-main rounded-pill px-32 py-12 fw-semibold d-flex align-items-center gap-8"
                    style={{ opacity: available <= 0 ? 0.5 : 1 }}
                  >
                    <i className="ph ph-shopping-cart" />
                    Add to Cart
                  </button>

                  {/* Wishlist */}
                  <button
                    onClick={handleWishlist}
                    className={`btn rounded-pill px-20 py-12 d-flex align-items-center gap-8 ${inWl ? "btn-danger" : "btn-outline-secondary"}`}
                    style={{ fontSize: 14 }}
                  >
                    <i className={`ph${inWl ? "-fill" : ""} ph-heart`} />
                    {inWl ? "In Wishlist" : "Wishlist"}
                  </button>
                </div>

                {/* Tags */}
                {product.tags?.length > 0 && (
                  <div className="d-flex flex-wrap gap-8 mb-16">
                    {product.tags.map(tag => (
                      <span key={tag} className="badge bg-gray-100 text-gray-700 rounded-pill px-10 py-4 text-xs">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Valkey info panel */}
                <div className="border border-main-100 rounded-12 p-16 mt-24" style={{ background: "#f0fff8" }}>
                  <p className="text-xs fw-bold text-main-600 mb-8">⚡ Stored in Valkey JSON</p>
                  <div className="d-flex gap-16 flex-wrap">
                    <span className="text-xs text-gray-600"><strong>Key:</strong> <code>{product.id}</code></span>
                    <span className="text-xs text-gray-600"><strong>Command:</strong> <code>JSON.GET {product.id}</code></span>
                    <span className="text-xs text-gray-600"><strong>SKU:</strong> {product.sku}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <FooterOne />
      <BottomFooter />
    </>
  );
};

export default ProductDetailsPage;
