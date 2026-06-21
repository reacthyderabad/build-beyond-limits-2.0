import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import RouteScrollToTop from "./helper/RouteScrollToTop";
import HomePageOne from "./pages/HomePageOne";
import HomePageTwo from "./pages/HomePageTwo";
import HomePageThree from "./pages/HomePageThree";
import ShopPage from "./pages/ShopPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import AccountPage from "./pages/AccountPage";
import BlogPage from "./pages/BlogPage";
import ContactPage from "./pages/ContactPage";
import PhosphorIconInit from "./helper/PhosphorIconInit";
import VendorPage from "./pages/VendorPage";
import VendorDetailsPage from "./pages/VendorDetailsPage";
import VendorTwoPage from "./pages/VendorTwoPage";
import VendorTwoDetailsPage from "./pages/VendorTwoDetailsPage";
import BecomeSellerPage from "./pages/BecomeSellerPage";
import WishlistPage from "./pages/WishlistPage";
import ComparisonPage from "./pages/ComparisonPage";

import AdminPage from "./pages/AdminPage";
import AnalyticsPage from "./pages/AnalyticsPage";

// Valkey + Breeth integrations
import { ValkeyProvider } from "./context/ValkeyContext";
import ValkeyMonitor from "./components/ValkeyMonitor";
import AIChatAssistant from "./components/AIChatAssistant";
import ValkeyBanner from "./components/ValkeyBanner";

function App() {
  return (
    <ValkeyProvider>
      <BrowserRouter>
        <RouteScrollToTop />
        <PhosphorIconInit />

        {/* Valkey live feature banner (scrolling) */}
        <ValkeyBanner />

        <Routes>
          <Route exact path="/" element={<HomePageOne />} />
          <Route exact path="/index-two" element={<HomePageTwo />} />
          <Route exact path="/index-three" element={<HomePageThree />} />
          <Route exact path="/shop" element={<ShopPage />} />
          <Route exact path="/product/:id" element={<ProductDetailsPage />} />
          <Route exact path="/cart" element={<CartPage />} />
          <Route exact path="/compare" element={<ComparisonPage />} />
          <Route exact path="/checkout" element={<CheckoutPage />} />
          <Route exact path="/become-seller" element={<BecomeSellerPage />} />
          <Route exact path="/wishlist" element={<WishlistPage />} />
          <Route exact path="/account" element={<AccountPage />} />
          <Route exact path="/blog" element={<BlogPage />} />
          <Route exact path="/contact" element={<ContactPage />} />
          <Route exact path="/vendor" element={<VendorPage />} />
          <Route exact path="/vendor-details" element={<VendorDetailsPage />} />
          <Route exact path="/vendor-two" element={<VendorTwoPage />} />
          <Route exact path="/vendor-two-details" element={<VendorTwoDetailsPage />} />
          <Route exact path="/admin" element={<AdminPage />} />
          <Route exact path="/analytics" element={<AnalyticsPage />} />
          {/* Legacy routes → redirects */}
          <Route path="/product-details" element={<Navigate to="/shop" replace />} />
          <Route path="/product-details-two" element={<Navigate to="/shop" replace />} />
          <Route path="/blog-details" element={<Navigate to="/blog" replace />} />
        </Routes>

        {/* Valkey Live Monitor (floating panel, bottom-right) */}
        <ValkeyMonitor />

        {/* AI Shopping Assistant powered by Breeth + Valkey */}
        <AIChatAssistant />
      </BrowserRouter>
    </ValkeyProvider>
  );
}

export default App;
