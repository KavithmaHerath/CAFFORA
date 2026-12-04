
import pool from "../config/database.js";

// Get active orders for the cashier
export async function getCashierOrders(req, res, next) {
  try {
    const [orders] = await pool.execute(
      `SELECT
        o.id,
        o.order_number,
        o.order_type,
        o.status,
        o.total_amount,
        o.created_at,
        u.full_name AS customer_name,
        p.payment_status,
        p.payment_method
      FROM orders o
      LEFT JOIN users u
        ON o.customer_id = u.id
      LEFT JOIN payments p
        ON p.order_id = o.id
      WHERE o.status IN (
        'pending',
        'accepted',
        'preparing',
        'ready'
      )
      ORDER BY o.created_at DESC`
    );

    res.status(200).json({
      success: true,
      orders: orders.map((order) => ({
        ...order,
        total_amount: Number(order.total_amount),
      })),
    });
  } catch (error) {
    next(error);
  }
}

// Record cash payment and complete an order
export async function completeCashPayment(req, res, next) {
  let connection;

  try {
    const { orderId } = req.params;

    connection = await pool.getConnection();

    await connection.beginTransaction();

    // Find and lock the order
    const [orders] = await connection.execute(
      `SELECT
        id,
        status,
        total_amount
      FROM orders
      WHERE id = ?
      FOR UPDATE`,
      [orderId]
    );

    if (orders.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const order = orders[0];

    // Only ready orders can be completed
    if (order.status !== "ready") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "Only ready orders can be paid and completed.",
      });
    }

    // Find and lock the payment record
    const [payments] = await connection.execute(
      `SELECT
        id,
        payment_status,
        payment_method
      FROM payments
      WHERE order_id = ?
      LIMIT 1
      FOR UPDATE`,
      [orderId]
    );

    if (payments.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Payment record not found.",
      });
    }

    const payment = payments[0];

    // Prevent duplicate payments
    if (payment.payment_status === "paid") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This order has already been paid.",
      });
    }

    // Record cash payment
    await connection.execute(
      `UPDATE payments
       SET
         payment_method = 'cash',
         payment_status = 'paid',
         amount = ?,
         paid_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [order.total_amount, payment.id]
    );

    // Mark the order as completed
    await connection.execute(
      `UPDATE orders
       SET status = 'completed'
       WHERE id = ?`,
      [orderId]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: "Cash payment recorded and order completed.",
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    next(error);

  } finally {
    if (connection) {
      connection.release();
    }
  }
}


// Get receipt for a successfully paid order
export async function getCashierReceipt(req, res, next) {
  try {
    const { orderId } = req.params;

    const [orders] = await pool.execute(
      `SELECT
        o.id,
        o.order_number,
        o.order_type,
        o.subtotal,
        o.discount_amount,
        o.total_amount,
        o.created_at,
        o.status,
        u.full_name AS customer_name
      FROM orders o
      LEFT JOIN users u ON o.customer_id = u.id
      WHERE o.id = ?
      LIMIT 1`,
      [orderId]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const order = orders[0];

    const [payments] = await pool.execute(
      `SELECT
        payment_method,
        payment_status,
        amount,
        transaction_reference,
        paid_at
      FROM payments
      WHERE order_id = ?
        AND payment_status = 'paid'
      ORDER BY paid_at DESC
      LIMIT 1`,
      [orderId]
    );

    // Only paid orders can generate receipts
    if (payments.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Receipt is only available after payment.",
      });
    }

    const [items] = await pool.execute(
      `SELECT
        product_name,
        size_name,
        unit_price,
        quantity,
        line_total
      FROM order_items
      WHERE order_id = ?`,
      [orderId]
    );

    return res.status(200).json({
      success: true,
      receipt: {
        ...order,
        subtotal: Number(order.subtotal),
        discount_amount: Number(order.discount_amount),
        total_amount: Number(order.total_amount),
        items: items.map((item) => ({
          ...item,
          unit_price: Number(item.unit_price),
          line_total: Number(item.line_total),
        })),
        payment: {
          ...payments[0],
          amount: Number(payments[0].amount),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
