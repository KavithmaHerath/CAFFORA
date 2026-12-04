
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Coffee,
  ShoppingBag,
  LogIn,
  LogOut,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  const dashboardPaths = {
    customer: "/dashboard",
    admin: "/admin",
    barista: "/barista",
    cashier: "/cashier",
  };

  const dashboardPath = user
    ? dashboardPaths[user.role]
    : null;

  // Show cart only for guests and customers
  const showCart = !user || user.role === "customer";

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <header className="site-header">
      <div className="container navbar">

        {/* Brand */}
        <Link to="/" className="brand">
          <Coffee size={27} strokeWidth={1.8} />
          <span>
            CAFFORA
          </span>
        </Link>

        {/* Main Navigation */}
        <nav className="nav-links">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>

          <NavLink to="/menu" className={navClass}>
            Menu
          </NavLink>

          <NavLink to="/about" className={navClass}>
            About
          </NavLink>

          <NavLink to="/contact" className={navClass}>
            Contact
          </NavLink>

          {/* Customer Order History */}
          {user?.role === "customer" && (
            <NavLink to="/orders" className={navClass}>
              My Orders
            </NavLink>
          )}

          {/* Role-based Dashboard */}
          {dashboardPath && (
            <NavLink to={dashboardPath} className={navClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        {/* Navigation Actions */}
        <div className="nav-actions">

          {/* Cart: Guests and Customers only */}
          {showCart && (
            <Link
              to="/cart"
              className="cart-link"
              aria-label="Shopping cart"
            >
              <ShoppingBag size={20} />
              <span>Cart</span>

              {cartCount > 0 && (
                <span className="cart-count">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Login / Logout */}
          {user ? (
            <button
              type="button"
              className="nav-auth-button"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          ) : (
            <Link to="/login" className="nav-auth-link">
              <LogIn size={17} />
              <span>Login</span>
            </Link>
          )}

        </div>
      </div>
    </header>
  );
}

export default Navbar;
