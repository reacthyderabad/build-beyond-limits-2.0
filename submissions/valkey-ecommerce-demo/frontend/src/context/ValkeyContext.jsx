import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const ValkeyContext = createContext(null);

export function ValkeyProvider({ children }) {
  const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
  const [wishlist, setWishlist] = useState({ items: [], itemCount: 0 });
  const [compare, setCompare] = useState({ items: [], itemCount: 0 });
  const [session, setSession] = useState(null);
  const [userId, setUserId] = useState("guest:demo");
  const [valkeyStats, setValkeyStats] = useState(null);
  const [lastValkeyOp, setLastValkeyOp] = useState(null);
  const [loading, setLoading] = useState(false);

  const apiFetch = useCallback(async (path, options = {}) => {
    try {
      const res = await fetch(`${API}${path}`, {
        headers: {
          "Content-Type": "application/json",
          "X-User-Id": userId,
          ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
          ...(options.headers || {}),
        },
        ...options,
      });
      return await res.json();
    } catch (err) {
      console.error("[Valkey API]", path, err.message);
      return null;
    }
  }, [userId, session]);

  const refreshCart = useCallback(async () => {
    const data = await apiFetch(`/api/cart?userId=${encodeURIComponent(userId)}`);
    if (data) {
      setCart(data);
      if (data.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    }
  }, [userId, apiFetch]);

  const refreshWishlist = useCallback(async () => {
    const data = await apiFetch(`/api/wishlist?userId=${encodeURIComponent(userId)}`);
    if (data) {
      setWishlist(data);
      if (data.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    }
  }, [userId, apiFetch]);

  const refreshCompare = useCallback(async () => {
    const data = await apiFetch(`/api/comparison?userId=${encodeURIComponent(userId)}`);
    if (data) {
      setCompare({ items: data.products || [], itemCount: data.count || 0 });
      if (data.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    }
  }, [userId, apiFetch]);

  useEffect(() => { refreshCart(); }, [refreshCart]);
  useEffect(() => { refreshWishlist(); }, [refreshWishlist]);
  useEffect(() => { refreshCompare(); }, [refreshCompare]);

  // Poll Valkey stats every 5s
  useEffect(() => {
    const fetchStats = async () => {
      const data = await apiFetch("/api/valkey-stats");
      if (data) setValkeyStats(data);
    };
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, [apiFetch]);

  const addToCart = async (product) => {
    setLoading(true);
    const data = await apiFetch("/api/cart/items", {
      method: "POST",
      body: JSON.stringify({
        userId,
        productId: product.id || product.productId,
        name: product.name,
        price: product.price?.amount || product.price,
        image: product.images?.[0]?.url || product.image,
        quantity: 1,
      }),
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    await refreshCart();
    setLoading(false);
    return data;
  };

  const removeFromCart = async (productId) => {
    setLoading(true);
    const data = await apiFetch(`/api/cart/items/${encodeURIComponent(productId)}?userId=${encodeURIComponent(userId)}`, {
      method: "DELETE",
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    await refreshCart();
    setLoading(false);
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);
    setLoading(true);
    const data = await apiFetch(`/api/cart/items/${encodeURIComponent(productId)}`, {
      method: "PATCH",
      body: JSON.stringify({ userId, quantity }),
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    await refreshCart();
    setLoading(false);
  };

  const clearCart = async () => {
    await apiFetch(`/api/cart?userId=${encodeURIComponent(userId)}`, { method: "DELETE" });
    await refreshCart();
  };

  const applyCoupon = async (couponCode) => {
    const data = await apiFetch("/api/cart/coupon", {
      method: "POST",
      body: JSON.stringify({ userId, couponCode, subtotal: cart.subtotal }),
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    return data;
  };

  const addToWishlist = async (product) => {
    const data = await apiFetch("/api/wishlist/items", {
      method: "POST",
      body: JSON.stringify({
        userId,
        productId: product.id || product.productId,
        name: product.name,
        price: product.price?.amount || product.price,
        image: product.images?.[0]?.url || product.image,
      }),
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    await refreshWishlist();
    return data;
  };

  const removeFromWishlist = async (productId) => {
    const data = await apiFetch(`/api/wishlist/items/${encodeURIComponent(productId)}?userId=${encodeURIComponent(userId)}`, {
      method: "DELETE",
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    await refreshWishlist();
  };

  const isInWishlist = (productId) => {
    return wishlist.items?.some(item => item.productId === productId);
  };

  const addToCompare = async (product) => {
    setLoading(true);
    const productId = product.id || product.productId;
    const data = await apiFetch("/api/comparison/add", {
      method: "POST",
      body: JSON.stringify({ userId, productId }),
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    await refreshCompare();
    setLoading(false);
    return data;
  };

  const removeFromCompare = async (productId) => {
    setLoading(true);
    const data = await apiFetch("/api/comparison/remove", {
      method: "DELETE",
      body: JSON.stringify({ userId, productId }),
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    await refreshCompare();
    setLoading(false);
    return data;
  };

  const clearCompare = async () => {
    setLoading(true);
    const data = await apiFetch("/api/comparison", {
      method: "DELETE",
      body: JSON.stringify({ userId }),
    });
    if (data?.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    await refreshCompare();
    setLoading(false);
  };

  const isInCompare = (productId) => {
    const pid = productId?.id || productId;
    return compare.items?.some(item => (item.id === pid || item.productId === pid));
  };

  const login = async (email, password) => {
    const data = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (data?.token) {
      setSession(data);
      setUserId(data.userId);
      if (data.valkeyOp) setLastValkeyOp({ op: data.valkeyOp, store: data.storedIn });
    }
    return data;
  };

  const logout = async () => {
    if (session?.token) {
      await apiFetch("/api/auth/logout", { method: "POST" });
    }
    setSession(null);
    setUserId("guest:demo");
  };

  const trackView = async (productId, categoryId) => {
    apiFetch("/api/ai/track-view", {
      method: "POST",
      body: JSON.stringify({ userId, productId, categoryId }),
    });
  };

  return (
    <ValkeyContext.Provider value={{
      cart, wishlist, compare, session, userId, valkeyStats, lastValkeyOp, loading,
      addToCart, removeFromCart, updateQuantity, clearCart, applyCoupon,
      addToWishlist, removeFromWishlist, isInWishlist, refreshWishlist,
      addToCompare, removeFromCompare, clearCompare, isInCompare, refreshCompare,
      login, logout, refreshCart, trackView, apiFetch,
    }}>
      {children}
    </ValkeyContext.Provider>
  );
}

export function useValkey() {
  const ctx = useContext(ValkeyContext);
  if (!ctx) throw new Error("useValkey must be used inside ValkeyProvider");
  return ctx;
}
