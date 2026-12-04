
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  CheckCircle,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { createOrder } from "../services/orderService";

function Cart() {
  const {
    cartItems,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { user } = useAuth();

  const [orderType, setOrderType] = useState("takeaway");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);

  const itemCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  async function handleCheckout() {
    setError("");

    if (!user) {
      setError("Please log in before placing your order.");
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const orderData = {
      orderType,
      notes: notes.trim(),
      items: cartItems.map((item) => ({
        productId: Number(item.id),
        quantity: Number(item.quantity),
      })),
    };

    try {
      setLoading(true);

      const result = await createOrder(orderData);

      setSuccessOrder(result.order);
      clearCart();
      setNotes("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (successOrder) {
    return (
      <main className="page-section">
        <div className="container">
          <div className="empty-cart">
            <CheckCircle
              size={52}
              color="#56845d"
              style={{ marginBottom: "16px" }}
            />

            <span className="eyebrow">ORDER CONFIRMED</span>

            <h1>Thank you for your order!</h1>

            <p>
              Your order has been successfully placed.
            </p>

            <h3>
              Order Number:{" "}
              {successOrder.orderNumber || successOrder.order_number}
            </h3>

            <p>
              Total: Rs.{" "}
              {Number(
                successOrder.totalAmount ??
                  successOrder.total_amount ??
                  cartTotal
              ).toLocaleString("en-LK")}
            </p>

            <Link
              to="/dashboard"
              className="button button-primary"
            >
              View My Orders
            </Link>

            <div style={{ marginTop: "14px" }}>
              <Link to="/menu">Continue Shopping</Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-section">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">YOUR SELECTION</span>
          <h1>Shopping Cart</h1>
          <p>Review the items you have selected.</p>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag
              size={48}
              style={{ marginBottom: "16px" }}
            />

            <h2>Your cart is empty</h2>

            <p>
              Choose something from our menu to get started.
            </p>

            <Link
              to="/menu"
              className="button button-primary"
            >
              Explore menu
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>

                    <p>
                      Rs.{" "}
                      {Number(item.price).toLocaleString("en-LK")}
                    </p>

                    <div className="quantity-control">
                      <button
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity - 1
                          )
                        }
                        disabled={item.quantity <= 1 || loading}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={15} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity + 1
                          )
                        }
                        disabled={loading}
                        aria-label="Increase quantity"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-end">
                    <strong>
                      Rs.{" "}
                      {(
                        Number(item.price) * item.quantity
                      ).toLocaleString("en-LK")}
                    </strong>

                    <button
                      className="remove-button"
                      onClick={() => removeFromCart(item.id)}
                      disabled={loading}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="order-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Items ({itemCount})</span>

                <span>
                  Rs. {cartTotal.toLocaleString("en-LK")}
                </span>
              </div>

              <div className="summary-row summary-total">
                <strong>Total</strong>

                <strong>
                  Rs. {cartTotal.toLocaleString("en-LK")}
                </strong>
              </div>

              <div style={{ marginTop: "24px" }}>
                <label htmlFor="orderType">
                  Order Type
                </label>

                <select
                  id="orderType"
                  value={orderType}
                  onChange={(event) =>
                    setOrderType(event.target.value)
                  }
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "12px",
                    marginTop: "8px",
                    marginBottom: "18px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    background: "#fff",
                  }}
                >
                  <option value="takeaway">Takeaway</option>
                  <option value="dine_in">Dine In</option>
                  <option value="pre_order">Pre-order</option>
                </select>

                <label htmlFor="orderNotes">
                  Special Instructions (Optional)
                </label>

                <textarea
                  id="orderNotes"
                  value={notes}
                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                  placeholder="Example: Less sugar, no extra foam..."
                  maxLength={500}
                  rows={3}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "12px",
                    marginTop: "8px",
                    marginBottom: "16px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    resize: "vertical",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              {error && (
                <p
                  role="alert"
                  style={{
                    color: "#b42318",
                    fontSize: "14px",
                    marginBottom: "14px",
                  }}
                >
                  {error}
                </p>
              )}

              <p className="summary-note">
                Payment method: Cash. Payment will be recorded
                by the cashier.
              </p>

              <button
                className="button button-primary checkout-button"
                onClick={handleCheckout}
                disabled={loading || cartItems.length === 0}
              >
                {loading
                  ? "Placing Order..."
                  : "Place Order"}
              </button>

              {!user && (
                <p className="summary-note">
                  Please{" "}
                  <Link to="/login">log in</Link> to place
                  your order.
                </p>
              )}
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Cart;
