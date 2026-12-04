
import { randomBytes } from "crypto";
import pool from "../config/database.js";

export async function createOrder(req, res, next) {
  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    const customerId = req.user.id;

    const {
      items,
      orderType = "takeaway",
      notes = "",
    } = req.body;

    // Validate order type
    const allowedOrderTypes = [
      "dine_in",
      "takeaway",
      "pre_order",
    ];

    if (!allowedOrderTypes.includes(orderType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order type.",
      });
    }

    // Validate notes
    if (typeof notes !== "string" || notes.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Order notes must be 500 characters or fewer.",
      });
    }

    // Validate cart items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    // Combine duplicate product IDs and validate quantities
    const quantities = new Map();

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);

      if (
        !Number.isSafeInteger(productId) ||
        productId <= 0 ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0 ||
        quantity > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }

      const newQuantity =
        (quantities.get(productId) || 0) + quantity;

      if (newQuantity > 50) {
        return res.status(400).json({
          success: false,
          message: "Maximum quantity per product is 50.",
        });
      }

      quantities.set(productId, newQuantity);
    }

    const productIds = [...quantities.keys()];
    const placeholders = productIds.map(() => "?").join(",");

    await connection.beginTransaction();
    transactionStarted = true;

    // Retrieve trusted product information from database
    const [products] = await connection.execute(
      `SELECT id, name, base_price, is_available
       FROM products
       WHERE id IN (${placeholders})
       FOR UPDATE`,
      productIds
    );

    if (products.length !== productIds.length) {
      const error = new Error(
        "One or more products could not be found."
      );
      error.statusCode = 400;
      throw error;
    }

    const productMap = new Map(
      products.map((product) => [
        Number(product.id),
        product,
      ])
    );

    let subtotalCents = 0;

    const orderItems = productIds.map((productId) => {
      const product = productMap.get(productId);

      if (!product.is_available) {
        const error = new Error(
          `${product.name} is currently unavailable.`
        );
        error.statusCode = 400;
        throw error;
      }

      const quantity = quantities.get(productId);

      // Work in cents to avoid floating-point rounding issues
      const unitPriceCents = Math.round(
        Number(product.base_price) * 100
      );

      const lineTotalCents = unitPriceCents * quantity;

      subtotalCents += lineTotalCents;

      return {
        productId,
        productName: product.name,
        unitPriceCents,
        quantity,
        lineTotalCents,
      };
    });

    const subtotal = (subtotalCents / 100).toFixed(2);
    const discountAmount = "0.00";
    const totalAmount = subtotal;

    const orderNumber =
      `BH-${Date.now()}-${randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

    // Create order
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        order_number,
        customer_id,
        order_type,
        status,
        subtotal,
        discount_amount,
        total_amount,
        notes
      )
      VALUES (?, ?, ?, 'pending', ?, ?, ?, ?)`,
      [
        orderNumber,
        customerId,
        orderType,
        subtotal,
        discountAmount,
        totalAmount,
        notes.trim() || null,
      ]
    );

    const orderId = orderResult.insertId;

    // Create order items
    for (const item of orderItems) {
      await connection.execute(
        `INSERT INTO order_items (
          order_id,
          product_id,
          variant_id,
          product_name,
          size_name,
          unit_price,
          quantity,
          line_total
        )
        VALUES (?, ?, NULL, ?, NULL, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.productName,
          (item.unitPriceCents / 100).toFixed(2),
          item.quantity,
          (item.lineTotalCents / 100).toFixed(2),
        ]
      );
    }

    // Create pending cash payment
    await connection.execute(
      `INSERT INTO payments (
        order_id,
        amount,
        payment_method,
        payment_status
      )
      VALUES (?, ?, 'cash', 'pending')`,
      [orderId, totalAmount]
    );

    await connection.commit();
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: {
        id: orderId,
        orderNumber,
        orderType,
        status: "pending",
        subtotal: Number(subtotal),
        discountAmount: Number(discountAmount),
        totalAmount: Number(totalAmount),
        items: orderItems.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPriceCents / 100,
          lineTotal: item.lineTotalCents / 100,
        })),
      },
    });
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  } finally {
    connection.release();
  }
}
