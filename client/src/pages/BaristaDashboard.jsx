
import { useEffect, useState } from "react";
import {
  Coffee,
  Clock,
  RefreshCw,
  ClipboardList,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  getBaristaOrders,
  updateBaristaOrderStatus,
} from "../services/baristaService";

function BaristaDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);

  async function loadOrders() {
    try {
      setError("");
      const data = await getBaristaOrders();
      setOrders(data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleStatusUpdate(orderId, status) {
    try {
      setUpdatingOrder(orderId);
      setError("");

      await updateBaristaOrderStatus(orderId, status);
      await loadOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update order status."
      );
    } finally {
      setUpdatingOrder(null);
    }
  }

  function getNextAction(status) {
    const actions = {
      pending: {
        label: "Accept Order",
        nextStatus: "accepted",
      },
      accepted: {
        label: "Start Preparing",
        nextStatus: "preparing",
      },
      preparing: {
        label: "Mark as Ready",
        nextStatus: "ready",
      },
    };

    return actions[status];
  }

  function formatDate(date) {
    return new Date(date).toLocaleString();
  }

  return (
    <main className="barista-dashboard">
      <div className="container">
        <div className="dashboard-heading">
          <div>
            <span className="section-eyebrow">
              BARISTA WORKSPACE
            </span>
            <h1>Order Management</h1>
            <p>
              Manage incoming orders and keep every coffee moving.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={loadOrders}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh Orders
          </button>
        </div>

        <div className="barista-summary">
          <div className="barista-summary-card">
            <ClipboardList size={23} />
            <div>
              <strong>{orders.length}</strong>
              <span>Active Orders</span>
            </div>
          </div>

          <div className="barista-summary-card">
            <Clock size={23} />
            <div>
              <strong>
                {orders.filter(
                  (order) => order.status === "pending"
                ).length}
              </strong>
              <span>Waiting Orders</span>
            </div>
          </div>

          <div className="barista-summary-card">
            <Coffee size={23} />
            <div>
              <strong>
                {orders.filter(
                  (order) => order.status === "preparing"
                ).length}
              </strong>
              <span>Preparing</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="barista-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="barista-empty">
            <RefreshCw size={28} />
            <p>Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="barista-empty">
            <Coffee size={42} />
            <h2>No Active Orders</h2>
            <p>
              New customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="barista-orders-grid">
            {orders.map((order) => {
              const action = getNextAction(order.status);

              return (
                <article
                  className="barista-order-card"
                  key={order.id}
                >
                  <div className="barista-order-header">
                    <div>
                      <span className="order-label">
                        ORDER NUMBER
                      </span>
                      <h3>{order.order_number}</h3>
                    </div>

                    <span
                      className={`order-status status-${order.status}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="barista-order-info">
                    <p>
                      <strong>Customer:</strong>{" "}
                      {order.customer_name || "Walk-in Customer"}
                    </p>

                    <p>
                      <strong>Order Type:</strong>{" "}
                      {order.order_type?.replace("_", " ")}
                    </p>

                    <p>
                      <strong>Time:</strong>{" "}
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <div className="barista-order-items">
                    <h4>Order Items</h4>

                    {order.items?.map((item) => (
                      <div
                        className="barista-order-item"
                        key={item.id}
                      >
                        <span>
                          {item.product_name}
                          {item.size_name
                            ? ` (${item.size_name})`
                            : ""}
                        </span>

                        <strong>
                          × {item.quantity}
                        </strong>
                      </div>
                    ))}
                  </div>

                  {order.notes && (
                    <div className="barista-order-notes">
                      <strong>Special Notes:</strong>
                      <p>{order.notes}</p>
                    </div>
                  )}

                  <div className="barista-order-footer">
                    <div>
                      <span>Total</span>
                      <strong>
                        Rs.{" "}
                        {Number(order.total_amount).toLocaleString(
                          "en-LK"
                        )}
                      </strong>
                    </div>

                    {action ? (
                      <button
                        className="barista-action-button"
                        disabled={updatingOrder === order.id}
                        onClick={() =>
                          handleStatusUpdate(
                            order.id,
                            action.nextStatus
                          )
                        }
                      >
                        {updatingOrder === order.id
                          ? "Updating..."
                          : action.label}
                      </button>
                    ) : (
                      <span className="ready-label">
                        <CheckCircle size={17} />
                        Ready
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default BaristaDashboard;
