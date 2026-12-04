
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  CheckCircle,
  Award,
  ArrowRight,
  Coffee,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getCustomerDashboard } from "../services/dashboardService";

function formatCurrency(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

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

function CustomerDashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const data = await getCustomerDashboard();
      setDashboard(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <main className="page-section container">
        <p>Loading your dashboard...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-section container">
        <div className="dashboard-message">
          <h2>Dashboard unavailable</h2>
          <p>{error}</p>
          <button
            type="button"
            className="button button-primary"
            onClick={loadDashboard}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-section container customer-dashboard">
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">CUSTOMER ACCOUNT</span>
          <h1>Welcome, {user?.full_name || "Customer"}!</h1>
          <p>
            Manage your orders and keep track of your CAFFORA rewards.
          </p>
        </div>

        <Link to="/menu" className="button button-primary">
          <Coffee size={17} />
          Explore Menu
        </Link>
      </section>

      <section className="dashboard-stats">
        <article className="dashboard-stat">
          <div className="stat-icon">
            <ShoppingBag size={21} />
          </div>
          <div>
            <span>Total Orders</span>
            <strong>{dashboard.totalOrders}</strong>
          </div>
        </article>

        <article className="dashboard-stat">
          <div className="stat-icon">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Completed Orders</span>
            <strong>{dashboard.completedOrders}</strong>
          </div>
        </article>

        <article className="dashboard-stat">
          <div className="stat-icon">
            <Award size={21} />
          </div>
          <div>
            <span>Available Points</span>
            <strong>{dashboard.loyaltyPoints}</strong>
          </div>
        </article>
      </section>

      <section className="dashboard-orders">
        <div className="dashboard-section-heading">
          <div>
            <span className="eyebrow">ORDER HISTORY</span>
            <h2>Recent Orders</h2>
          </div>

          <Link to="/menu" className="text-link">
            Order Again <ArrowRight size={16} />
          </Link>
        </div>

        {dashboard.recentOrders.length === 0 ? (
          <div className="dashboard-empty">
            <ShoppingBag size={32} />
            <h3>No orders yet</h3>
            <p>Your orders will appear here after you place one.</p>
            <Link to="/menu" className="button button-primary">
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.order_number}</td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      {order.order_type.replace("_", " ")}
                    </td>
                    <td>{order.item_count}</td>
                    <td>{formatCurrency(order.total_amount)}</td>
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
        )}
      </section>
    </main>
  );
}

export default CustomerDashboard;
