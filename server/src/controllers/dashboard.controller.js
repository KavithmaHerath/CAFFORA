
import pool from "../config/database.js";

export async function getCustomerDashboard(req, res, next) {
  try {
    const customerId = req.user.id;

    const [summaryRows] = await pool.execute(
      `SELECT
          COUNT(*) AS total_orders,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)
            AS completed_orders
       FROM orders
       WHERE customer_id = ?`,
      [customerId]
    );

    const [loyaltyRows] = await pool.execute(
      `SELECT points_balance, lifetime_points
       FROM loyalty_accounts
       WHERE user_id = ?
       LIMIT 1`,
      [customerId]
    );

    const [recentOrders] = await pool.execute(
      `SELECT
          o.id,
          o.order_number,
          o.order_type,
          o.status,
          o.total_amount,
          o.created_at,
          (
            SELECT COALESCE(SUM(oi.quantity), 0)
            FROM order_items oi
            WHERE oi.order_id = o.id
          ) AS item_count
       FROM orders o
       WHERE o.customer_id = ?
       ORDER BY o.created_at DESC
       LIMIT 5`,
      [customerId]
    );

    const summary = summaryRows[0];
    const loyalty = loyaltyRows[0];

    res.status(200).json({
      success: true,
      dashboard: {
        totalOrders: Number(summary.total_orders || 0),
        completedOrders: Number(summary.completed_orders || 0),
        loyaltyPoints: Number(loyalty?.points_balance || 0),
        lifetimePoints: Number(loyalty?.lifetime_points || 0),
        recentOrders: recentOrders.map((order) => ({
          ...order,
          total_amount: Number(order.total_amount),
          item_count: Number(order.item_count),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
}
