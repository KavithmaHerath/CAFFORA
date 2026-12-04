
import pool from "../config/database.js";

export async function getAdminDashboard(req, res, next) {
  try {
    // --------------------------------------------------
    // PAGINATION SETTINGS
    // --------------------------------------------------

    // Get page number from the URL.
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    // Display five orders per page.
    const limit = 5;

    // Calculate the database offset.
    const offset = (page - 1) * limit;

    // --------------------------------------------------
    // TODAY'S ORDER SUMMARY
    // --------------------------------------------------

    const [orderSummary] = await pool.execute(`
      SELECT
        COUNT(*) AS today_orders,

        COALESCE(
          SUM(
            CASE
              WHEN status = 'completed'
              THEN total_amount
              ELSE 0
            END
          ), 0
        ) AS today_revenue,

        SUM(
          CASE
            WHEN status IN (
              'pending',
              'accepted',
              'preparing'
            )
            THEN 1
            ELSE 0
          END
        ) AS pending_orders

      FROM orders
      WHERE DATE(created_at) = CURDATE()
    `);

    // --------------------------------------------------
    // TOTAL AVAILABLE PRODUCTS
    // --------------------------------------------------

    const [productSummary] = await pool.execute(`
      SELECT COUNT(*) AS total_products
      FROM products
      WHERE is_available = TRUE
    `);

    // --------------------------------------------------
    // LOW STOCK INGREDIENTS
    // --------------------------------------------------

    const [lowStockIngredients] = await pool.execute(`
      SELECT
        id,
        name,
        stock_quantity,
        reserved_quantity,
        reorder_level,
        unit

      FROM ingredients

      WHERE (
        stock_quantity - reserved_quantity
      ) <= reorder_level

      ORDER BY stock_quantity ASC

      LIMIT 5
    `);

    // --------------------------------------------------
    // COUNT ALL ORDERS
    // --------------------------------------------------

    // IMPORTANT:
    // Do not use LIMIT 5 in this query.
    // We need the actual total number of orders.

    const [orderCountResult] = await pool.execute(`
      SELECT COUNT(*) AS total_orders
      FROM orders
    `);

    const totalOrders = Number(
      orderCountResult[0].total_orders || 0
    );

    // Calculate total pages.
    const totalPages = Math.ceil(
      totalOrders / limit
    );

    // --------------------------------------------------
    // FETCH ORDERS FOR THE CURRENT PAGE
    // --------------------------------------------------

    // LIMIT and OFFSET are parameterized.
    // Each page retrieves only its five orders.

    const [recentOrders] = await pool.execute(
      `
        SELECT
          o.id,
          o.order_number,
          o.status,
          o.total_amount,
          o.order_type,
          o.created_at,
          u.full_name AS customer_name

        FROM orders o

        LEFT JOIN users u
          ON o.customer_id = u.id

        ORDER BY
          o.created_at DESC,
          o.id DESC

        LIMIT ? OFFSET ?
      `,
      [limit, offset]
    );

    // --------------------------------------------------
    // RESPONSE DATA
    // --------------------------------------------------

    const summary = orderSummary[0];
    const products = productSummary[0];

    res.status(200).json({
      success: true,

      dashboard: {
        // Summary cards
        todayOrders: Number(
          summary.today_orders || 0
        ),

        todayRevenue: Number(
          summary.today_revenue || 0
        ),

        pendingOrders: Number(
          summary.pending_orders || 0
        ),

        totalProducts: Number(
          products.total_products || 0
        ),

        // Inventory
        lowStockIngredients,

        // Current page orders
        recentOrders: recentOrders.map((order) => ({
          ...order,

          total_amount: Number(
            order.total_amount || 0
          ),
        })),

        // Pagination information
        pagination: {
          currentPage: page,
          totalPages,
          totalOrders,
          ordersPerPage: limit,
        },
      },
    });

  } catch (error) {
    next(error);
  }
}
