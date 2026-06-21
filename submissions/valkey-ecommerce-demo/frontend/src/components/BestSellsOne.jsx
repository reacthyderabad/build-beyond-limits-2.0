import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCountdown } from '../helper/Countdown';
import { useValkey } from '../context/ValkeyContext';

const BEST_SELL_PRODUCTS = [
  {
    id: "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d",
    name: "Sony WF-1000XM5 Earbuds",
    brand: "Sony",
    price: { amount: 24999, currency: "INR", compareAt: 29999 },
    images: [{ url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=300&h=300&fit=crop&auto=format" }],
    ratings: { average: 4.9, count: 1876 },
    inventory: { quantity: 95, reserved: 20 },
  },
  {
    id: "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f",
    name: "Galaxy Ultra Pro 256GB",
    brand: "Samsung",
    price: { amount: 89999, currency: "INR", compareAt: 99999 },
    images: [{ url: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=300&h=300&fit=crop&auto=format" }],
    ratings: { average: 4.6, count: 2341 },
    inventory: { quantity: 150, reserved: 12 },
  },
  {
    id: "product:0192d4e6-4e6a-7c9d-8f1b-2c3d4e5f6a7b",
    name: "Nike Air Max Sneakers",
    brand: "Nike",
    price: { amount: 12999, currency: "INR", compareAt: 15999 },
    images: [{ url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop&auto=format" }],
    ratings: { average: 4.5, count: 3210 },
    inventory: { quantity: 200, reserved: 15 },
  },
  {
    id: "product:0192d4e6-3d5f-7b8c-9e0a-1b2c3d4e5f6a",
    name: "Dell XPS 15 Laptop",
    brand: "Dell",
    price: { amount: 149999, currency: "INR", compareAt: 179999 },
    images: [{ url: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=300&h=300&fit=crop&auto=format" }],
    ratings: { average: 4.8, count: 892 },
    inventory: { quantity: 45, reserved: 5 },
  },
];

const BestSellsOne = () => {
    const [timeLeft, setTimeLeft] = useState(getCountdown());
    const { addToCart } = useValkey();
    const [adding, setAdding] = useState(null);
    const [toast, setToast] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

    useEffect(() => {
        const fetchBestSells = async () => {
            try {
                const res = await fetch(`${API}/api/products?category=category:grocery&limit=4`);
                const data = await res.json();
                setProducts(data.products || data || []);
            } catch (err) {
                console.error("[BestSellsOne] fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchBestSells();
    }, [API]);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimeLeft(getCountdown());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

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

    const fmtPrice = (amt) => `₹${Number(amt).toLocaleString("en-IN")}`;

    return (
        <section className="best sells pb-80">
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
                <div className="section-heading">
                    <div className="flex-between flex-wrap gap-8">
                        <h5 className="mb-0">Daily Best Sells</h5>
                    </div>
                </div>
                <div className="row g-12">
                    <div className="col-xxl-8">
                        {loading ? (
                            <div className="text-center py-40">
                                <div className="spinner-border text-main-600" role="status" />
                                <p className="mt-12 text-gray-500">Loading best sells…</p>
                            </div>
                        ) : (
                            <div className="row gy-4">
                                {products.slice(0, 4).map((product) => {
                                    const qty = product.inventory?.quantity || 0;
                                    const res = product.inventory?.reserved || 0;
                                    const inStock = (qty - res) > 0;
                                    const isAdding = adding === product.id;
                                    const img = product.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop";
                                    return (
                                        <div key={product.id} className="col-md-6">
                                            <div className="product-card style-two h-100 p-8 border border-gray-100 hover-border-main-600 rounded-16 position-relative transition-2 flex-align gap-16">
                                                <div className="">
                                                    <span className="product-card__badge bg-danger-600 px-8 py-4 text-sm text-white">
                                                        Sale{" "}
                                                    </span>
                                                    <div className="product-card__thumb flex-center">
                                                        <img
                                                            src={img}
                                                            alt={product.name}
                                                            style={{ width: "100%", maxHeight: 140, objectFit: "contain", borderRadius: 8 }}
                                                            onError={e => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop"; }}
                                                        />
                                                    </div>
                                                    <div className="countdown">
                                                        <ul className="countdown-list style-three flex-align flex-wrap">
                                                            <li className="countdown-list__item text-heading flex-align gap-4 text-sm fw-medium">
                                                                <span className="hours" />{timeLeft.hours} Hours
                                                            </li>
                                                            <li className="countdown-list__item text-heading flex-align gap-4 text-sm fw-medium">
                                                                <span className="minutes" />{timeLeft.minutes} Min
                                                            </li>
                                                            <li className="countdown-list__item text-heading flex-align gap-4 text-sm fw-medium">
                                                                <span className="seconds" />{timeLeft.seconds} Sec
                                                            </li>
                                                        </ul>
                                                    </div>
                                                </div>
                                                <div className="product-card__content">
                                                    <div className="product-card__price mb-8">
                                                        {product.price?.compareAt && (
                                                            <span className="text-gray-400 text-md fw-semibold text-decoration-line-through d-block">
                                                                {fmtPrice(product.price.compareAt)}
                                                            </span>
                                                        )}
                                                        <span className="text-heading text-md fw-semibold">
                                                            {fmtPrice(product.price?.amount || product.price)}
                                                        </span>
                                                    </div>
                                                    <div className="flex-align gap-6 mb-6">
                                                        <span className="text-xs fw-bold text-gray-600">{product.ratings?.average || 4.5}</span>
                                                        <span className="text-15 fw-bold text-warning-600 d-flex">
                                                            <i className="ph-fill ph-star" />
                                                        </span>
                                                        <span className="text-xs fw-bold text-gray-600">({(product.ratings?.count || 0).toLocaleString()})</span>
                                                    </div>
                                                    <h6 className="title text-lg fw-semibold mt-8 mb-8">
                                                        <Link to={`/product/${encodeURIComponent(product.id)}`} className="link text-line-2">
                                                            {product.name}
                                                        </Link>
                                                    </h6>
                                                    <div className="flex-align gap-4 mb-12">
                                                        <span className="text-main-600 text-md d-flex">
                                                            <i className="ph-fill ph-storefront" />
                                                        </span>
                                                        <span className="text-gray-500 text-xs">By {product.brand}</span>
                                                    </div>
                                                    <button
                                                        onClick={() => inStock && handleAddToCart(product)}
                                                        disabled={!inStock || isAdding}
                                                        className="product-card__cart btn bg-main-50 text-main-600 hover-bg-main-600 hover-text-white py-11 px-24 rounded-pill flex-align gap-8 mt-8 w-100 justify-content-center"
                                                        style={{ border: "none", cursor: inStock ? "pointer" : "not-allowed", opacity: !inStock ? 0.5 : 1 }}
                                                    >
                                                        {isAdding ? "Adding…" : "Add To Cart"} <i className="ph ph-shopping-cart" />
                                                    </button>
                                                    <div style={{
                                                        fontSize: 10, color: "#00a86b", background: "#e6f9f1",
                                                        borderRadius: 4, padding: "2px 6px", display: "inline-block",
                                                        fontFamily: "monospace", fontWeight: 600, marginTop: 6,
                                                    }}>
                                                        ⚡ HSET cart:{"{userId}"}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                    <div className="col-xxl-4">
                        <div className="position-relative rounded-16 bg-light-purple overflow-hidden p-28 z-1 text-center">
                            <div className="">
                                <img
                                    src="assets/images/bg/special-snacks.png"
                                    alt=""
                                    className="position-absolute inset-block-start-0 inset-inline-start-0 z-n1 w-100 h-100 cover-img"
                                />
                                <div className="d-xxl-block d-none">
                                    <img src="assets/images/thumbs/special-snacks-img.png" alt="" />
                                </div>
                            </div>
                            <div className="py-xl-4">
                                <h4 className="mb-8">Special Offers</h4>
                                <div className="countdown my-32">
                                    <ul className="countdown-list style-two flex-center flex-wrap">
                                        <li className="countdown-list__item text-heading flex-align gap-4 text-sm fw-medium colon-white">
                                            <span className="hours" />{timeLeft.hours} Hours
                                        </li>
                                        <li className="countdown-list__item text-heading flex-align gap-4 text-sm fw-medium colon-white">
                                            <span className="minutes" />{timeLeft.minutes} Min
                                        </li>
                                        <li className="countdown-list__item text-heading flex-align gap-4 text-sm fw-medium colon-white">
                                            <span className="seconds" />{timeLeft.seconds} Sec
                                        </li>
                                    </ul>
                                </div>
                                <Link
                                    to="/shop"
                                    className="mt-16 btn btn-main-two fw-medium d-inline-flex align-items-center rounded-pill gap-8"
                                    tabIndex={0}
                                >
                                    Shop Now
                                    <span className="icon text-xl d-flex">
                                        <i className="ph ph-arrow-right" />
                                    </span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default BestSellsOne
