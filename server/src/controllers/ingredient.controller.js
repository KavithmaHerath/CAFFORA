
import pool from "../config/database.js";

// Get all ingredients
export async function getIngredients(req, res, next) {
  try {
    const [ingredients] = await pool.query(`
      SELECT
        id,
        name,
        unit,
        stock_quantity,
        reserved_quantity,
        reorder_level,
        (stock_quantity - reserved_quantity) AS available_quantity,
        CASE
          WHEN (stock_quantity - reserved_quantity) <= reorder_level
          THEN 1
          ELSE 0
        END AS is_low_stock,
        updated_at
      FROM ingredients
      ORDER BY name ASC
    `);

    return res.status(200).json({
      success: true,
      ingredients,
    });
  } catch (error) {
    next(error);
  }
}

// Add ingredient
export async function createIngredient(req, res, next) {
  try {
    const { name, unit, stock_quantity, reorder_level } = req.body;

    if (!name || !name.trim() || !unit || !unit.trim()) {
      return res.status(400).json({
        success: false,
        message: "Ingredient name and unit are required.",
      });
    }

    const stock = Number(stock_quantity ?? 0);
    const reorder = Number(reorder_level ?? 0);

    if (
      !Number.isFinite(stock) ||
      !Number.isFinite(reorder) ||
      stock < 0 ||
      reorder < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock quantity and reorder level must be valid non-negative numbers.",
      });
    }

    const [existing] = await pool.query(
      "SELECT id FROM ingredients WHERE name = ?",
      [name.trim()]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An ingredient with this name already exists.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO ingredients
       (name, unit, stock_quantity, reorder_level)
       VALUES (?, ?, ?, ?)`,
      [name.trim(), unit.trim(), stock, reorder]
    );

    return res.status(201).json({
      success: true,
      message: "Ingredient created successfully.",
      ingredientId: result.insertId,
    });
  } catch (error) {
    next(error);
  }
}

// Update ingredient details
export async function updateIngredient(req, res, next) {
  try {
    const { id } = req.params;
    const { name, unit, reorder_level } = req.body;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ingredient ID.",
      });
    }

    if (!name || !name.trim() || !unit || !unit.trim()) {
      return res.status(400).json({
        success: false,
        message: "Ingredient name and unit are required.",
      });
    }

    const reorder = Number(reorder_level);

    if (!Number.isFinite(reorder) || reorder < 0) {
      return res.status(400).json({
        success: false,
        message: "Reorder level must be a valid non-negative number.",
      });
    }

    const [existing] = await pool.query(
      "SELECT id FROM ingredients WHERE id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Ingredient not found.",
      });
    }

    const [duplicate] = await pool.query(
      "SELECT id FROM ingredients WHERE name = ? AND id != ?",
      [name.trim(), id]
    );

    if (duplicate.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Another ingredient already uses this name.",
      });
    }

    await pool.query(
      `UPDATE ingredients
       SET name = ?, unit = ?, reorder_level = ?
       WHERE id = ?`,
      [name.trim(), unit.trim(), reorder, id]
    );

    return res.status(200).json({
      success: true,
      message: "Ingredient updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

// Update stock quantity
export async function updateIngredientStock(req, res, next) {
  try {
    const { id } = req.params;
    const { stock_quantity } = req.body;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ingredient ID.",
      });
    }

    const stock = Number(stock_quantity);

    if (!Number.isFinite(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock quantity must be a valid non-negative number.",
      });
    }

    const [existing] = await pool.query(
      "SELECT id, reserved_quantity FROM ingredients WHERE id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Ingredient not found.",
      });
    }

    if (stock < Number(existing[0].reserved_quantity)) {
      return res.status(400).json({
        success: false,
        message: "Stock cannot be lower than the reserved quantity.",
      });
    }

    await pool.query(
      "UPDATE ingredients SET stock_quantity = ? WHERE id = ?",
      [stock, id]
    );

    return res.status(200).json({
      success: true,
      message: "Ingredient stock updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}
