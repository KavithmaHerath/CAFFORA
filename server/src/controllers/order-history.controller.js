
import pool from "../config/database.js";

export async function getCustomerOrderHistory(req, res, next) {
  try {
    const customerId = req.user.id;

    const [orders] = await pool.query(
      `SELECT
        o.id,
        o.order_number,
        o.order_type,
        o.status,
        o.subtotal,
        o.discount_amount,
        o.total_amount,
        o.notes,
        o.created_at,
        p.payment_method,
        p.payment_status
      FROM orders o
      LEFT JOIN payments p ON p.order_id = o.id
      WHERE o.customer_id = ?
      ORDER BY o.created_at DESC`,
      [customerId]
    );

    for (const order of orders) {
      const [items] = await pool.query(
        `SELECT
          product_name,
          size_name,
          unit_price,
          quantity,
          line_total
        FROM order_items
        WHERE order_id = ?`,
        [order.id]
      );

      order.items = items;
    }

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    next(error);
  }
}
