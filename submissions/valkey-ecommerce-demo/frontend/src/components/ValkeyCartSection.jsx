import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useValkey } from "../context/ValkeyContext";

const VALKEY_BADGE_STYLE = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  background: "#EBF8FF",
  color: "#2C7A7B",
  borderRadius: 4,
  padding: "2px 7px",
  fontSize: 10,
  fontWeight: 600,
  fontFamily: "monospace",
  border: "1px solid #B2F5EA",
};

function ValkeyBadge({ op }) {
  return (
    <span style={VALKEY_BADGE_STYLE}>
      <i className="ph ph-lightning" style={{ fontSize: 10 }} />
      {op}
    </span>
  );
}

export default function ValkeyCartSection() {
  const { cart, removeFromCart, updateQuantity, clearCart, applyCoupon, loading } = useValkey();
  const [couponCode, setCouponCode] = useState("");
  const [couponResult, setCouponResult] = useState(null);
  const [couponError, setCouponError] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    setCouponError(null);
    setCouponResult(null);
    const result = await applyCoupon(couponCode.trim());
    if (result?.success) {
      setCouponResult(result);
    } else {
      setCouponError(result?.error || result?.message || "Invalid coupon");
    }
    setApplyingCoupon(false);
  };

  const finalTotal = couponResult
    ? couponResult.finalTotal
    : cart.subtotal;

  return (
    <section className="cart py-80">
      <div className="container container-lg">
        {/* Valkey header badge */}
        <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, color: "#718096", fontWeight: 600 }}>Cart powered by</span>
          <ValkeyBadge op="HSET / HGETALL" />
          <span style={{ fontSize: 11, color: "#A0AEC0" }}>Valkey Hash · 7-day TTL</span>
        </div>

        <div className="row gy-4">
          <div className="col-xl-9 col-lg-8">
            <div className="cart-table border border-gray-100 rounded-8 px-40 py-48">
              {cart.items.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 0" }}>
                  <i className="ph ph-shopping-cart-simple" style={{ fontSize: 48, color: "#A0AEC0" }} />
                  <p style={{ color: "#718096", marginTop: 12 }}>
                    Your cart is empty.{" "}
                    <Link to="/shop" style={{ color: "#38B2AC" }}>Continue Shopping</Link>
                  </p>
                  <div style={{ marginTop: 8 }}>
                    <ValkeyBadge op="HGETALL cart:{userId}" />
                  </div>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto scroll-sm scroll-sm-horizontal">
                    <table className="table style-three">
                      <thead>
                        <tr>
                          <th className="h6 mb-0 text-lg fw-bold">Remove</th>
                          <th className="h6 mb-0 text-lg fw-bold">Product</th>
                          <th className="h6 mb-0 text-lg fw-bold">Price</th>
                          <th className="h6 mb-0 text-lg fw-bold">Quantity</th>
                          <th className="h6 mb-0 text-lg fw-bold">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart.items.map((item) => (
                          <tr key={item.productId} style={{ opacity: loading ? 0.6 : 1, transition: "opacity 0.2s" }}>
                            <td>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId)}
                                className="remove-tr-btn flex-align gap-12 hover-text-danger-600"
                                disabled={loading}
                              >
                                <i className="ph ph-x-circle text-2xl d-flex" />
                                Remove
                              </button>
                            </td>
                            <td>
                              <div className="table-product d-flex align-items-center gap-24">
                                <Link
                                  to="/product-details"
                                  className="table-product__thumb border border-gray-100 rounded-8 flex-center"
                                >
                                  <img
                                    src={item.image || "assets/images/thumbs/product-img1.png"}
                                    alt={item.name}
                                    style={{ width: 60, height: 60, objectFit: "cover" }}
                                  />
                                </Link>
                                <div className="table-product__content text-start">
                                  <h6 className="title text-lg fw-semibold mb-8">
                                    <Link to="/product-details" className="link text-line-2">
                                      {item.name}
                                    </Link>
                                  </h6>
                                  <div style={{ marginTop: 6 }}>
                                    <ValkeyBadge op="HSET cart" />
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="text-lg h6 mb-0 fw-semibold">
                                ₹{(item.price || 0).toLocaleString("en-IN")}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <button
                                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                  style={{
                                    width: 28, height: 28, border: "1px solid #E2E8F0",
                                    borderRadius: 4, background: "#F7FAFC", cursor: "pointer", fontSize: 16,
                                  }}
                                  disabled={loading}
                                >−</button>
                                <span style={{ minWidth: 28, textAlign: "center", fontWeight: 600 }}>{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                  style={{
                                    width: 28, height: 28, border: "1px solid #E2E8F0",
                                    borderRadius: 4, background: "#F7FAFC", cursor: "pointer", fontSize: 16,
                                  }}
                                  disabled={loading}
                                >+</button>
                              </div>
                            </td>
                            <td>
                              <span className="text-lg h6 mb-0 fw-semibold">
                                ₹{((item.price || 0) * item.quantity).toLocaleString("en-IN")}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex-between flex-wrap gap-16 mt-16">
                    <form onSubmit={handleCoupon} className="flex-align gap-16">
                      <input
                        type="text"
                        className="common-input"
                        placeholder="Coupon Code (try VALKEY10)"
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value)}
                        style={{ maxWidth: 200 }}
                      />
                      <button
                        type="submit"
                        className="btn btn-main py-18 rounded-8"
                        disabled={applyingCoupon}
                      >
                        {applyingCoupon ? "Applying…" : "Apply Coupon"}
                      </button>
                    </form>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-lg text-gray-500 hover-text-main-600"
                    >
                      Clear Cart
                    </button>
                  </div>

                  {couponResult && (
                    <div style={{ marginTop: 12, padding: "10px 14px", background: "#C6F6D5", borderRadius: 8, fontSize: 13 }}>
                      <i className="ph ph-check-circle" style={{ color: "#276749" }} />{" "}
                      Coupon <strong>{couponResult.coupon?.code}</strong> applied!
                      You save ₹{couponResult.discount?.toLocaleString("en-IN")}
                      <div style={{ marginTop: 4 }}><ValkeyBadge op="JSON.GET + SISMEMBER" /></div>
                    </div>
                  )}
                  {couponError && (
                    <div style={{ marginTop: 12, padding: "10px 14px", background: "#FED7D7", borderRadius: 8, fontSize: 13, color: "#9B2C2C" }}>
                      <i className="ph ph-x-circle" /> {couponError}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="col-xl-3 col-lg-4">
            <div className="cart-sidebar border border-gray-100 rounded-8 px-24 py-40">
              <h6 className="text-xl mb-32">Cart Totals</h6>

              {/* Valkey storage info */}
              <div style={{ marginBottom: 16, padding: "10px 12px", background: "#EBF8FF", borderRadius: 8, fontSize: 11 }}>
                <div style={{ color: "#2C7A7B", fontWeight: 700, marginBottom: 4 }}>
                  <i className="ph ph-lightning" /> Stored in Valkey Hash
                </div>
                <div style={{ color: "#4A5568", fontFamily: "monospace", fontSize: 10 }}>
                  HGETALL cart:{"{userId}"}
                </div>
                <div style={{ color: "#718096", marginTop: 2, fontSize: 10 }}>
                  TTL: 7 days · Auto-expires on abandon
                </div>
              </div>

              <div className="bg-color-three rounded-8 p-24">
                <div className="mb-32 flex-between gap-8">
                  <span className="text-gray-900 font-heading-two">Subtotal</span>
                  <span className="text-gray-900 fw-semibold">
                    ₹{cart.subtotal?.toLocaleString("en-IN") || "0"}
                  </span>
                </div>
                {couponResult && (
                  <div className="mb-32 flex-between gap-8">
                    <span className="text-gray-900 font-heading-two" style={{ color: "#276749" }}>Discount</span>
                    <span className="fw-semibold" style={{ color: "#276749" }}>
                      −₹{couponResult.discount?.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
                <div className="mb-32 flex-between gap-8">
                  <span className="text-gray-900 font-heading-two">Delivery</span>
                  <span className="text-gray-900 fw-semibold">Free</span>
                </div>
                <div className="mb-0 flex-between gap-8">
                  <span className="text-gray-900 font-heading-two">Tax (18% GST)</span>
                  <span className="text-gray-900 fw-semibold">
                    ₹{Math.round(finalTotal * 0.18).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="bg-color-three rounded-8 p-24 mt-24">
                <div className="flex-between gap-8">
                  <span className="text-gray-900 text-xl fw-semibold">Total</span>
                  <span className="text-gray-900 text-xl fw-semibold">
                    ₹{Math.round(finalTotal * 1.18).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <Link to="/checkout" className="btn btn-main mt-40 py-18 w-100 rounded-8">
                Proceed to Checkout
              </Link>

              {/* Try coupons hint */}
              <div style={{ marginTop: 16, padding: "10px 12px", background: "#FFFFF0", borderRadius: 8, fontSize: 11, color: "#744210" }}>
                <i className="ph ph-tag" /> Try coupons: <strong>VALKEY10</strong>, <strong>FLAT500</strong>, <strong>BREETH20</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
