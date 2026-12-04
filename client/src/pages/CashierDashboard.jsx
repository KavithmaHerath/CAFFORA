
import { useEffect, useState } from "react";

import {
  RefreshCw,
  Receipt,
  Clock,
  Banknote,
  CheckCircle,
  AlertCircle,
  Printer,
  X,
} from "lucide-react";

import {
  getCashierOrders,
  completeCashPayment,
  getCashierReceipt,
} from "../services/cashierService";

function CashierDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [receiptLoading, setReceiptLoading] = useState(false);

  async function loadOrders() {
    try {
      setError("");

      const data = await getCashierOrders();
      setOrders(data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load cashier orders."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handlePayment(orderId) {
    const confirmed = window.confirm(
      "Confirm that the cash payment has been received?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(orderId);
      setError("");

      // First record the payment
      await completeCashPayment(orderId);

      // Only retrieve receipt after successful payment
      setReceiptLoading(true);

      const receiptData = await getCashierReceipt(orderId);

      setReceipt(receiptData);

      // Refresh active orders
      await loadOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Payment was recorded, but the receipt could not be loaded. Please check the order before retrying."
      );

      await loadOrders();
    } finally {
      setProcessingId(null);
      setReceiptLoading(false);
    }
  }

  function handlePrintReceipt() {
    window.print();
  }

  const readyOrders = orders.filter(
    (order) => order.status === "ready"
  );

  const pendingOrders = orders.filter(
    (order) => order.payment_status === "pending"
  );

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <main className="cashier-dashboard">
      <div className="container">
        <div className="dashboard-heading">
          <div>
            <span className="section-eyebrow">
              CASHIER WORKSPACE
            </span>

            <h1>Cashier Dashboard</h1>

            <p>
              Manage ready orders and record cash payments.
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

        <div className="cashier-summary">
          <div className="cashier-summary-card">
            <Receipt size={23} />
            <div>
              <strong>{orders.length}</strong>
              <span>Active Orders</span>
            </div>
          </div>

          <div className="cashier-summary-card">
            <Clock size={23} />
            <div>
              <strong>{readyOrders.length}</strong>
              <span>Ready Orders</span>
            </div>
          </div>

          <div className="cashier-summary-card">
            <Banknote size={23} />
            <div>
              <strong>{pendingOrders.length}</strong>
              <span>Pending Payments</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="cashier-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="cashier-empty">
            <RefreshCw size={28} />
            <p>Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="cashier-empty">
            <Receipt size={42} />
            <h2>No Active Orders</h2>
            <p>
              Orders ready for payment will appear here.
            </p>
          </div>
        ) : (
          <div className="cashier-table-wrapper">
            <table className="cashier-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Total</th>
                  <th>Order Status</th>
                  <th>Payment</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.order_number}</strong>
                    </td>

                    <td>
                      {order.customer_name || "Walk-in Customer"}
                    </td>

                    <td>
                      {order.order_type?.replace("_", " ")}
                    </td>

                    <td>
                      Rs. {formatPrice(order.total_amount)}
                    </td>

                    <td>
                      <span
                        className={`cashier-status status-${order.status}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`cashier-status payment-${order.payment_status}`}
                      >
                        {order.payment_status || "Not recorded"}
                      </span>
                    </td>

                    <td>
                      {order.status === "ready" &&
                      order.payment_status === "pending" ? (
                        <button
                          className="cashier-pay-button"
                          disabled={processingId === order.id}
                          onClick={() => handlePayment(order.id)}
                        >
                          {processingId === order.id
                            ? "Processing..."
                            : "Record Cash"}
                        </button>
                      ) : order.payment_status === "paid" ? (
                        <span className="cashier-paid-label">
                          <CheckCircle size={16} />
                          Paid
                        </span>
                      ) : (
                        <span className="cashier-waiting-label">
                          Waiting
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="cashier-table-note">
              Showing {orders.length} active orders.
            </p>
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      {receipt && (
        <div className="receipt-modal-overlay">
          <div className="receipt-modal">
            <div className="receipt-modal-header">
              <div>
                <span className="section-eyebrow">
                  PAYMENT SUCCESSFUL
                </span>
                <h2>Order Receipt</h2>
              </div>

              <button
                className="receipt-close-button"
                onClick={() => setReceipt(null)}
                aria-label="Close receipt"
              >
                <X size={20} />
              </button>
            </div>

            {/* Printable Receipt */}
            <div className="receipt-print-area">
              <div className="receipt-brand">
                <h2>CAFFORA</h2>
                <p>Fresh Coffee, Happy Moments</p>
                <span>PAYMENT RECEIPT</span>
              </div>

              <div className="receipt-divider" />

              <div className="receipt-details">
                <div>
                  <span>Order Number</span>
                  <strong>{receipt.order_number}</strong>
                </div>

                <div>
                  <span>Date</span>
                  <strong>
                    {receipt.created_at
                      ? new Date(receipt.created_at).toLocaleString(
                          "en-LK"
                        )
                      : "-"}
                  </strong>
                </div>

                <div>
                  <span>Customer</span>
                  <strong>
                    {receipt.customer_name || "Walk-in Customer"}
                  </strong>
                </div>

                <div>
                  <span>Order Type</span>
                  <strong>
                    {receipt.order_type?.replace("_", " ")}
                  </strong>
                </div>
              </div>

              <div className="receipt-divider" />

              <table className="receipt-items-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>
                  {receipt.items?.map((item, index) => (
                    <tr key={index}>
                      <td>
                        {item.product_name}
                        {item.size_name
                          ? ` (${item.size_name})`
                          : ""}
                      </td>

                      <td>{item.quantity}</td>

                      <td>
                        {formatPrice(item.unit_price)}
                      </td>

                      <td>
                        {formatPrice(item.line_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="receipt-divider" />

              <div className="receipt-totals">
                <div>
                  <span>Subtotal</span>
                  <strong>
                    Rs. {formatPrice(receipt.subtotal)}
                  </strong>
                </div>

                <div>
                  <span>Discount</span>
                  <strong>
                    Rs. {formatPrice(receipt.discount_amount)}
                  </strong>
                </div>

                <div className="receipt-grand-total">
                  <span>Total Paid</span>
                  <strong>
                    Rs. {formatPrice(receipt.total_amount)}
                  </strong>
                </div>
              </div>

              <div className="receipt-divider" />

              <div className="receipt-payment-details">
                <div>
                  <span>Payment Method</span>
                  <strong>
                    {receipt.payment?.payment_method?.toUpperCase()}
                  </strong>
                </div>

                <div>
                  <span>Payment Status</span>
                  <strong className="receipt-paid-status">
                    PAID
                  </strong>
                </div>

                <div>
                  <span>Paid At</span>
                  <strong>
                    {receipt.payment?.paid_at
                      ? new Date(
                          receipt.payment.paid_at
                        ).toLocaleString("en-LK")
                      : "-"}
                  </strong>
                </div>
              </div>

              <div className="receipt-footer">
                <h3>Thank You!</h3>
                <p>Thank you for visiting CAFFORA.</p>
                <p>We hope to see you again.</p>
              </div>
            </div>

            <div className="receipt-modal-actions">
              <button
                className="receipt-print-button"
                onClick={handlePrintReceipt}
              >
                <Printer size={18} />
                Print Receipt
              </button>

              <button
                className="receipt-done-button"
                onClick={() => setReceipt(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {receiptLoading && (
        <div className="receipt-loading">
          Loading receipt...
        </div>
      )}
    </main>
  );
}

export default CashierDashboard;
