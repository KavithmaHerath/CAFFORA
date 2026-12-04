import pool from "../config/database.js";

export async function getBaristaOrders(req, res, next) {
  try {
    const [orders] = await pool.execute(`
      SELECT
        o.id,
        o.order_number,
        o.order_type,
        o.status,
        o.total_amount,
        o.notes,
        o.created_at,
        u.full_name AS customer_name
      FROM orders o
      LEFT JOIN users u ON o.customer_id = u.id
      WHERE o.status IN ('pending', 'accepted', 'preparing')
      ORDER BY
        CASE o.status
          WHEN 'pending' THEN 1
          WHEN 'accepted' THEN 2
          WHEN 'preparing' THEN 3
        END,
        o.created_at ASC
    `);

    const orderIds = orders.map((order) => order.id);

    let items = [];

    if (orderIds.length > 0) {
      const placeholders = orderIds.map(() => "?").join(",");

      const [itemRows] = await pool.execute(
        `SELECT
          id,
          order_id,
          product_name,
          size_name,
          quantity,
          unit_price,
          line_total
         FROM order_items
         WHERE order_id IN (${placeholders})
         ORDER BY id ASC`,
        orderIds
      );

      items = itemRows;
    }

    const formattedOrders = orders.map((order) => ({
      ...order,
      total_amount: Number(order.total_amount),
      items: items
        .filter((item) => item.order_id === order.id)
        .map((item) => ({
          ...item,
          unit_price: Number(item.unit_price),
          line_total: Number(item.line_total),
        })),
    }));

    res.status(200).json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedTransitions = {
      pending: ["accepted"],
      accepted: ["preparing"],
      preparing: ["ready"],
    };

    if (!status || !["accepted", "preparing", "ready"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const [orders] = await pool.execute(
      "SELECT id, status FROM orders WHERE id = ? LIMIT 1",
      [id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const currentStatus = orders[0].status;

    if (!allowedTransitions[currentStatus]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${currentStatus} to ${status}.`,
      });
    }

    await pool.execute(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, id]
    );

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}