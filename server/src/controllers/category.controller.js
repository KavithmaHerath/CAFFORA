
import pool from "../config/database.js";

// Get all categories (Admin)
export async function getAdminCategories(req, res, next) {
  try {
    const [categories] = await pool.query(
      `SELECT id, name, description, is_active, created_at
       FROM categories
       ORDER BY id DESC`
    );

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    next(error);
  }
}

// Create category
export async function createCategory(req, res, next) {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const cleanName = name.trim();

    if (cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Category name cannot exceed 80 characters.",
      });
    }

    const [existing] = await pool.query(
      "SELECT id FROM categories WHERE name = ?",
      [cleanName]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This category already exists.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO categories (name, description)
       VALUES (?, ?)`,
      [cleanName, description?.trim() || null]
    );

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category: {
        id: result.insertId,
        name: cleanName,
        description: description?.trim() || null,
        is_active: 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Update category
export async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const cleanName = name.trim();

    if (cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Category name cannot exceed 80 characters.",
      });
    }

    const [existing] = await pool.query(
      "SELECT id FROM categories WHERE id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const [duplicate] = await pool.query(
      "SELECT id FROM categories WHERE name = ? AND id != ?",
      [cleanName, id]
    );

    if (duplicate.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This category name is already in use.",
      });
    }

    await pool.query(
      `UPDATE categories
       SET name = ?, description = ?
       WHERE id = ?`,
      [cleanName, description?.trim() || null, id]
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

// Activate / Deactivate category
export async function updateCategoryStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    if (typeof is_active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_active must be true or false.",
      });
    }

    const [result] = await pool.query(
      `UPDATE categories
       SET is_active = ?
       WHERE id = ?`,
      [is_active, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: `Category ${is_active ? "activated" : "deactivated"} successfully.`,
    });
  } catch (error) {
    next(error);
  }
}
