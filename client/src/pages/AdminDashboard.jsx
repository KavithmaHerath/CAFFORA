
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ShoppingBag,
  DollarSign,
  Clock,
  Package,
  PackagePlus,
  ArrowRight,
  AlertTriangle,
  ClipboardList,
  RefreshCw,
  FolderOpen,
  Boxes,
  Users,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getAdminDashboard } from "../services/adminDashboardService";

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

// Format amounts as Sri Lankan Rupees
function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Format order dates
function formatDate(date) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Return CSS class for order status
function getStatusClass(status) {
  const classes = {
    pending: "status-pending",
    accepted: "status-accepted",
    preparing: "status-preparing",
    ready: "status-ready",
    completed: "status-completed",
    cancelled: "status-cancelled",
  };

  return classes[status] || "status-default";
}

// --------------------------------------------------
// ADMIN DASHBOARD
// --------------------------------------------------

function AdminDashboard() {
  const { user } = useAuth();

  // --------------------------------------------------
  // DASHBOARD STATES
  // --------------------------------------------------

  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // Current orders page
  const [currentPage, setCurrentPage] = useState(1);

  // Pagination loading state
  const [pageLoading, setPageLoading] = useState(false);

  // --------------------------------------------------
  // PAGINATION DATA
  // --------------------------------------------------

  const recentOrders = dashboard?.recentOrders || [];

  const pagination = dashboard?.pagination || {};

  const totalOrders = pagination.totalOrders || 0;

  const totalPages = pagination.totalPages || 0;

  const ordersPerPage = pagination.ordersPerPage || 5;

  // Calculate the displayed order range
  const startIndex =
    totalOrders === 0
      ? 0
      : (currentPage - 1) * ordersPerPage + 1;

  const endIndex = Math.min(
    currentPage * ordersPerPage,
    totalOrders
  );

  // --------------------------------------------------
  // LOAD DASHBOARD DATA
  // --------------------------------------------------

  async function loadDashboard(page = 1, showLoading = true) {
    try {
      setError("");

      if (showLoading) {
        setPageLoading(true);
      }

      // Request the selected page from the backend.
      const data = await getAdminDashboard(page);

      // Save dashboard data.
      setDashboard(data);

      // Update current page using backend response.
      setCurrentPage(
        data.pagination?.currentPage || page
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load the admin dashboard."
      );

    } finally {
      setLoading(false);
      setPageLoading(false);
    }
  }

  // --------------------------------------------------
  // INITIAL DASHBOARD LOAD
  // --------------------------------------------------

  useEffect(() => {
    loadDashboard(1, false);
  }, []);

  // --------------------------------------------------
  // PREVIOUS PAGE
  // --------------------------------------------------

  function handlePrevious() {
    if (currentPage > 1 && !pageLoading) {
      loadDashboard(currentPage - 1);
    }
  }

  // --------------------------------------------------
  // NEXT PAGE
  // --------------------------------------------------

  function handleNext() {
    if (
      currentPage < totalPages &&
      !pageLoading
    ) {
      loadDashboard(currentPage + 1);
    }
  }

  // --------------------------------------------------
  // REFRESH DASHBOARD
  // --------------------------------------------------

  function handleRefresh() {
    loadDashboard(1);
  }

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------

  if (loading) {
    return (
      <main className="page-section container">
        <p>Loading admin dashboard...</p>
      </main>
    );
  }

  // --------------------------------------------------
  // ERROR STATE
  // --------------------------------------------------

  if (error) {
    return (
      <main className="page-section container">
        <div className="dashboard-message">

          <h2>Dashboard unavailable</h2>

          <p>{error}</p>

          <button
            type="button"
            className="button button-primary"
            onClick={() => loadDashboard(currentPage)}
          >
            <RefreshCw size={16} />
            Try Again
          </button>

        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // MAIN DASHBOARD
  // --------------------------------------------------

  return (
    <main className="page-section container admin-dashboard">

      {/* ==========================================
          WELCOME SECTION
      ========================================== */}

      <section className="dashboard-welcome">

        <div>
          <span className="eyebrow">
            CAFFORA MANAGEMENT
          </span>

          <h1>
            Welcome,{" "}
            {user?.fullName || user?.full_name || "Admin"}!
          </h1>

          <p>
            Here's an overview of your coffee shop operations.
          </p>
        </div>

        <button
          type="button"
          className="button button-primary"
          onClick={handleRefresh}
          disabled={pageLoading}
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>

      </section>

      {/* ==========================================
          SUMMARY CARDS
      ========================================== */}

      <section className="dashboard-stats admin-stats">

        {/* Today's Orders */}

        <article className="dashboard-stat">

          <div className="stat-icon">
            <ShoppingBag size={21} />
          </div>

          <div>
            <span>Today's Orders</span>

            <strong>
              {dashboard?.todayOrders ?? 0}
            </strong>
          </div>

        </article>

        {/* Today's Revenue */}

        <article className="dashboard-stat">

          <div className="stat-icon">
            <DollarSign size={21} />
          </div>

          <div>
            <span>Today's Revenue</span>

            <strong>
              {formatCurrency(dashboard?.todayRevenue)}
            </strong>
          </div>

        </article>

        {/* Pending Orders */}

        <article className="dashboard-stat">

          <div className="stat-icon">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending Orders</span>

            <strong>
              {dashboard?.pendingOrders ?? 0}
            </strong>
          </div>

        </article>

        {/* Total Products */}

        <article className="dashboard-stat">

          <div className="stat-icon">
            <Package size={21} />
          </div>

          <div>
            <span>Total Products</span>

            <strong>
              {dashboard?.totalProducts ?? 0}
            </strong>
          </div>

        </article>

      </section>

      {/* ==========================================
          PRODUCT MANAGEMENT
      ========================================== */}

      <section className="admin-dashboard-section">

        <div className="dashboard-section-heading">

          <div>
            <span className="eyebrow">
              CATALOG MANAGEMENT
            </span>

            <h2>Product Management</h2>

            <p>
              Manage your coffee menu, product details and images.
            </p>
          </div>

        </div>

        {/* Manage Products */}

        <article className="product-management-card">

          <div className="product-management-icon">
            <PackagePlus size={28} />
          </div>

          <div className="product-management-content">

            <h3>Manage Products</h3>

            <p>
              Add new drinks, update product prices, upload
              product images and control product availability.
            </p>

          </div>

          <Link
            to="/admin/products"
            className="button button-primary"
          >
            Manage Products
            <ArrowRight size={17} />
          </Link>

        </article>

        {/* Manage Categories */}

        <article className="product-management-card">

          <div className="product-management-icon">
            <FolderOpen size={28} />
          </div>

          <div className="product-management-content">

            <h3>Manage Categories</h3>

            <p>
              Add new categories, update category details and
              control category availability.
            </p>

          </div>

          <Link
            to="/admin/categories"
            className="button button-primary"
          >
            Manage Categories
            <ArrowRight size={17} />
          </Link>

        </article>

        {/* Manage Inventory */}

        <article className="product-management-card">

          <div className="product-management-icon">
            <Boxes size={28} />
          </div>

          <div className="product-management-content">

            <h3>Manage Inventory</h3>

            <p>
              Monitor ingredient stock levels, update quantities,
              manage supplies and track low stock alerts.
            </p>

          </div>

          <Link
            to="/admin/inventory"
            className="button button-primary"
          >
            Manage Inventory
            <ArrowRight size={17} />
          </Link>

        </article>

        {/* Manage Staff */}

        <article className="product-management-card">

          <div className="product-management-icon">
            <Users size={28} />
          </div>

          <div className="product-management-content">

            <h3>Manage Staff</h3>

            <p>
              Create cashier and barista accounts, update staff
              details and manage account access.
            </p>

          </div>

          <Link
            to="/admin/staff"
            className="button button-primary"
          >
            Manage Staff
            <ArrowRight size={17} />
          </Link>

        </article>

      </section>

      {/* ==========================================
          RECENT ORDERS
      ========================================== */}

      <section className="admin-dashboard-section">

        <div className="dashboard-section-heading">

          <div>
            <span className="eyebrow">
              LATEST ACTIVITY
            </span>

            <h2>Recent Orders</h2>

            <p>
              View and navigate through all customer orders.
            </p>
          </div>

        </div>

        {recentOrders.length === 0 ? (

          // No orders available

          <div className="dashboard-empty">

            <ClipboardList size={32} />

            <h3>No orders yet</h3>

            <p>
              New customer orders will appear here.
            </p>

          </div>

        ) : (

          <>

            {/* Orders Table */}

            <div className="orders-table-wrapper">

              <table className="orders-table">

                <thead>
                  <tr>
                    <th>Order Number</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {recentOrders.map((order) => (

                    <tr key={order.id}>

                      <td>
                        {order.order_number}
                      </td>

                      <td>
                        {order.customer_name || "Walk-in Customer"}
                      </td>

                      <td>
                        {formatDate(order.created_at)}
                      </td>

                      <td>
                        {(order.order_type || "").replace("_", " ")}
                      </td>

                      <td>
                        {formatCurrency(order.total_amount)}
                      </td>

                      <td>

                        <span
                          className={`order-status ${getStatusClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* ======================================
                ORDERS PAGINATION
            ====================================== */}

            <div className="orders-pagination">

              {/* Previous Button */}

              <button
                type="button"
                className="button button-light"
                onClick={handlePrevious}
                disabled={
                  currentPage === 1 || pageLoading
                }
              >
                Previous
              </button>

              {/* Page Information */}

              <div className="pagination-info">

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <small>
                  Showing {startIndex}–{endIndex} of{" "}
                  {totalOrders} orders
                </small>

                {pageLoading && (
                  <small>
                    Loading orders...
                  </small>
                )}

              </div>

              {/* Next Button */}

              <button
                type="button"
                className="button button-light"
                onClick={handleNext}
                disabled={
                  currentPage >= totalPages || pageLoading
                }
              >
                Next
              </button>

            </div>

          </>

        )}

      </section>

      {/* ==========================================
          LOW STOCK INGREDIENTS
      ========================================== */}

      <section className="admin-dashboard-section">

        <div className="dashboard-section-heading">

          <div>
            <span className="eyebrow">
              INVENTORY MONITORING
            </span>

            <h2>Low Stock Ingredients</h2>
          </div>

        </div>

        {(dashboard?.lowStockIngredients || []).length === 0 ? (

          <div className="dashboard-empty">

            <Package size={32} />

            <h3>All stock levels look good</h3>

            <p>
              No ingredients are currently below their reorder level.
            </p>

          </div>

        ) : (

          <div className="low-stock-list">

            {dashboard.lowStockIngredients.map((ingredient) => (

              <article
                className="low-stock-item"
                key={ingredient.id}
              >

                <div className="low-stock-icon">
                  <AlertTriangle size={20} />
                </div>

                <div className="low-stock-details">

                  <strong>
                    {ingredient.name}
                  </strong>

                  <span>
                    Reorder level: {ingredient.reorder_level}{" "}
                    {ingredient.unit}
                  </span>

                </div>

                <div className="low-stock-quantity">

                  <strong>
                    {Number(
                      ingredient.stock_quantity -
                        ingredient.reserved_quantity
                    ).toLocaleString("en-LK")}
                  </strong>

                  <span>
                    {ingredient.unit} available
                  </span>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}

export default AdminDashboard;
