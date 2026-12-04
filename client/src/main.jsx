
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

// Main application
import App from "./App";

// Shared components
import ScrollToTop from "./components/ScrollToTop";

// Context providers
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";

// Global styles - keep this first
import "./index.css";

// Shared component styles
import "./styles/Navbar.css";
import "./styles/Footer.css";

// Customer page styles
import "./styles/Cart.css";
import "./styles/CustomerDashboard.css";
import "./styles/OrderHistory.css";

// Admin dashboard and management styles
import "./styles/AdminDashboard.css";
import "./styles/AdminProductManagement.css";
import "./styles/AdminProducts.css";
import "./styles/AdminCategories.css";
import "./styles/AdminInventory.css";
import "./styles/AdminStaff.css";

// Barista and cashier dashboard styles
import "./styles/BaristaDashboard.css";
import "./styles/CashierDashboard.css";
import "./styles/Receipt.css";

// Public page styles
import "./styles/Home.css";
import "./styles/Menu.css";
import "./styles/About.css";
import "./styles/Contact.css";

// Authentication styles
import "./styles/Auth.css";

// Render the application
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* Scroll to the top when navigating between pages */}
      <ScrollToTop />

      {/* Provide authentication and cart state to the app */}
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
