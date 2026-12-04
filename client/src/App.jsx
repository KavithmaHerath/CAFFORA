
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";

import CustomerDashboard from "./pages/CustomerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import BaristaDashboard from "./pages/BaristaDashboard";
import CashierDashboard from "./pages/CashierDashboard";
import OrderHistory from "./pages/OrderHistory";
import AdminCategories from "./pages/AdminCategories";
import AdminInventory from "./pages/AdminInventory";
import AdminStaff from "./pages/AdminStaff";
import ScrollToTop from "./components/ScrollToTop";


// Admin product page
import AdminProducts from "./pages/AdminProducts";

function Unauthorized() {
  return (
    <main className="page-section container">
      <h1>Access Denied</h1>
      <p>You do not have permission to access this page.</p>
    </main>
  );
}

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Customer routes */}
        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/orders" element={<OrderHistory />} />
        </Route>

        {/* Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
        </Route>

        {/* Barista routes */}
        <Route element={<ProtectedRoute allowedRoles={["barista"]} />}>
          <Route path="/barista" element={<BaristaDashboard />} />
        </Route>

        {/* Cashier routes */}
        <Route element={<ProtectedRoute allowedRoles={["cashier"]} />}>
          <Route path="/cashier" element={<CashierDashboard />} />
        </Route>

        <Route
      path="/admin/categories"
      element={<AdminCategories />}
        />

        <Route path="/admin/inventory" element={<AdminInventory />} />

        <Route path="/admin/staff" element={<AdminStaff />} />

        {/* 404 route */}
        <Route
          path="*"
          element={
            <main className="page-section container">
              <h1>Page not found</h1>
              <p>The page you are looking for does not exist.</p>
            </main>
          }
        />
      </Routes>


      <Footer />
    </>
  );
}

export default App;
