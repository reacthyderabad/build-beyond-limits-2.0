import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useValkey } from "../context/ValkeyContext";

const PRODUCT_IMAGES = {
  "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=200&h=200&fit=crop&auto=format",
  "product:0192d4e6-3d5f-7b8c-9e0a-1b2c3d4e5f6a": "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=200&h=200&fit=crop&auto=format",
  "product:0192d4e6-4e6a-7c9d-8f1b-2c3d4e5f6a7b": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&h=200&fit=crop&auto=format",
  "product:0192d4e6-5f7b-7d0e-8a2c-3d4e5f6a7b8c": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=200&h=200&fit=crop&auto=format",
  "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200&h=200&fit=crop&auto=format",
  "product:0192d4e6-7b9d-7f2a-8c4e-5f6a7b8c9d0e": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=200&h=200&fit=crop&auto=format",
};

const WishListSection = () => {
  const { wishlist, removeFromWishlist, addToCart, userId } = useValkey();
  const [removing, setRemoving] = useState(null);
  const [addingCart, setAddingCart] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const handleRemove = async (productId) => {
    setRemoving(productId);
    await removeFromWishlist(productId);
    setRemoving(null);
    setToast("Removed from wishlist");
  };

  const handleAddToCart = async (item) => {
    setAddingCart(item.productId);
    await addToCart({
      id: item.productId,
      name: item.name,
      price: { amount: item.price },
      image: item.image,
    });
    setAddingCart(null);
    setToast(`${item.name} added to cart!`);
  };

  const fmtPrice = (p) => `₹${Number(p || 0).toLocaleString("en-IN")}`;

  const items = wishlist.items || [];

  return (
    <section className="cart py-80">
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
        {/* Valkey header */}
        <div className="d-flex align-items-center justify-content-between mb-24 flex-wrap gap-8">
          <h4 className="fw-bold mb-0">
            My Wishlist
            <span className="ms-8 text-gray-500 fw-normal text-lg">({items.length} items)</span>
          </h4>
          <span style={{
            fontSize: 11, color: "#00a86b", background: "#e6f9f1",
            borderRadius: 4, padding: "3px 10px", fontFamily: "monospace", fontWeight: 700,
          }}>
            ⚡ HGETALL wishlist:{userId}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-80">
            <i className="ph ph-heart text-6xl text-gray-200 d-block mb-16" />
            <h5 className="text-gray-500 mb-8">Your wishlist is empty</h5>
            <p className="text-gray-400 text-sm mb-24">Browse products and click the heart icon to save them here.</p>
            <Link to="/shop" className="btn btn-main rounded-pill px-32">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="row gy-4">
            <div className="col-12">
              <div className="cart-table border border-gray-100 rounded-16 overflow-hidden">
                <div className="overflow-x-auto scroll-sm">
                  <table className="table mb-0">
                    <thead style={{ background: "#f8f9fa" }}>
                      <tr>
                        <th className="px-24 py-20 text-sm fw-bold text-gray-700 border-bottom border-gray-100">Remove</th>
                        <th className="px-24 py-20 text-sm fw-bold text-gray-700 border-bottom border-gray-100">Product</th>
                        <th className="px-24 py-20 text-sm fw-bold text-gray-700 border-bottom border-gray-100">Price</th>
                        <th className="px-24 py-20 text-sm fw-bold text-gray-700 border-bottom border-gray-100">Valkey Op</th>
                        <th className="px-24 py-20 text-sm fw-bold text-gray-700 border-bottom border-gray-100">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => {
                        const img = PRODUCT_IMAGES[item.productId] || item.image;
                        return (
                          <tr key={item.productId} className="border-bottom border-gray-100">
                            {/* Remove */}
                            <td className="px-24 py-20">
                              <button
                                onClick={() => handleRemove(item.productId)}
                                disabled={removing === item.productId}
                                className="d-flex align-items-center gap-8 text-gray-500 hover-text-danger-600"
                                style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                              >
                                <i className="ph ph-x-circle text-2xl" />
                                {removing === item.productId ? "Removing…" : "Remove"}
                              </button>
                            </td>

                            {/* Product */}
                            <td className="px-24 py-20">
                              <div className="d-flex align-items-center gap-16">
                                <Link
                                  to={`/product/${encodeURIComponent(item.productId)}`}
                                  className="border border-gray-100 rounded-8 flex-center overflow-hidden"
                                  style={{ width: 72, height: 72, flexShrink: 0 }}
                                >
                                  <img
                                    src={img}
                                    alt={item.name}
                                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                                    onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop"; }}
                                  />
                                </Link>
                                <div>
                                  <Link
                                    to={`/product/${encodeURIComponent(item.productId)}`}
                                    className="fw-semibold text-gray-900 hover-text-main-600 text-sm"
                                  >
                                    {item.name}
                                  </Link>
                                  <p className="text-xs text-gray-400 mt-4">Added {new Date(item.addedAt).toLocaleDateString()}</p>
                                </div>
                              </div>
                            </td>

                            {/* Price */}
                            <td className="px-24 py-20">
                              <span className="fw-semibold text-heading">{fmtPrice(item.price)}</span>
                            </td>

                            {/* Valkey Op */}
                            <td className="px-24 py-20">
                              <span style={{
                                fontSize: 10, color: "#00a86b", background: "#e6f9f1",
                                borderRadius: 4, padding: "2px 6px", fontFamily: "monospace", fontWeight: 700,
                              }}>
                                ⚡ HDEL wishlist:{userId}
                              </span>
                            </td>

                            {/* Add to cart */}
                            <td className="px-24 py-20">
                              <button
                                onClick={() => handleAddToCart(item)}
                                disabled={addingCart === item.productId}
                                className="btn btn-main rounded-pill px-16 py-8 text-sm d-flex align-items-center gap-8"
                                style={{ whiteSpace: "nowrap" }}
                              >
                                <i className="ph ph-shopping-cart" />
                                {addingCart === item.productId ? "Adding…" : "Add to Cart"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Valkey info */}
            <div className="col-12">
              <div className="border border-main-100 rounded-12 p-16" style={{ background: "#f0fff8" }}>
                <p className="text-xs fw-bold text-main-600 mb-4">⚡ Wishlist stored in Valkey Hash</p>
                <p className="text-xs text-gray-600 mb-0">
                  Key: <code>wishlist:{userId}</code> · Commands: <code>HSET</code> (add) · <code>HDEL</code> (remove) · <code>HGETALL</code> (list)
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default WishListSection;
