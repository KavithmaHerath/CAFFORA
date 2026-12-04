
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, RefreshCw } from "lucide-react";
import { getCustomerOrderHistory } from "../services/orderHistoryService";

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrders() {
    try {
      setLoading(true);
      setError("");
      const data = await getCustomerOrderHistory();
      setOrders(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your order history."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function formatDate(date) {
    return new Date(date).toLocaleString("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function formatStatus(status) {
    return status.replaceAll("_", " ");
  }

  return (
    <main className="page-section">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">YOUR CAFFORA ACTIVITY</span>
          <h1>My Orders</h1>
          <p>View your previous orders and track their status.</p>
        </div>

        {loading ? (
          <p>Loading your orders...</p>
        ) : error ? (
          <div className="empty-cart">
            <p>{error}</p>
            <button
              className="button button-primary"
              onClick={loadOrders}
            >
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-cart">
            <Package size={44} />
            <h2>No orders yet</h2>
            <p>Your placed orders will appear here.</p>
            <Link to="/menu" className="button button-primary">
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="order-history-list">
            {orders.map((order) => (
              <article className="order-history-card" key={order.id}>
                <div className="order-history-header">
                  <div>
                    <span className="eyebrow">ORDER NUMBER</span>
                    <h3>{order.order_number}</h3>
                    <p>{formatDate(order.created_at)}</p>
                  </div>

                  <span className={`order-status status-${order.status}`}>
                    {formatStatus(order.status)}
                  </span>
                </div>

                <div className="order-history-items">
                  {order.items?.map((item, index) => (
                    <div
                      className="order-history-item"
                      key={`${order.id}-${index}`}
                    >
                      <span>
                        {item.product_name}
                        {item.size_name ? ` (${item.size_name})` : ""}
                        {" "}× {item.quantity}
                      </span>
                      <span>
                        Rs. {Number(item.line_total).toLocaleString("en-LK")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="order-history-footer">
                  <div>
                    <p>
                      {order.order_type.replaceAll("_", " ")}
                    </p>
                    <small>
                      Payment: {order.payment_status || "Pending"}
                    </small>
                  </div>

                  <strong>
                    Rs. {Number(order.total_amount).toLocaleString("en-LK")}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default OrderHistory;
