
import bcrypt from "bcryptjs";
import pool from "../config/database.js";

// Get all staff members
export async function getStaff(req, res, next) {
  try {
    const [staff] = await pool.execute(
      `SELECT id, full_name, email, phone, role, is_active,
              created_at, updated_at
       FROM users
       WHERE role IN ('cashier', 'barista')
       ORDER BY created_at DESC`
    );

    return res.status(200).json({
      success: true,
      staff,
    });
  } catch (error) {
    next(error);
  }
}

// Create a cashier or barista account
export async function createStaff(req, res, next) {
  try {
    const { fullName, email, password, phone, role } = req.body;

    if (
      typeof fullName !== "string" ||
      fullName.trim().length < 2 ||
      fullName.trim().length > 120
    ) {
      return res.status(400).json({
        success: false,
        message: "Full name must contain 2-120 characters.",
      });
    }

    if (
      typeof email !== "string" ||
      email.trim().length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72 ||
      !/[A-Za-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be 8-72 characters and include a letter and a number.",
      });
    }

    if (role !== "cashier" && role !== "barista") {
      return res.status(400).json({
        success: false,
        message: "Staff role must be cashier or barista.",
      });
    }

    if (
      phone !== undefined &&
      phone !== null &&
      (typeof phone !== "string" || phone.trim().length > 25)
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone number must not exceed 25 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [normalizedEmail]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await pool.execute(
      `INSERT INTO users
       (full_name, email, password_hash, phone, role)
       VALUES (?, ?, ?, ?, ?)`,
      [
        fullName.trim(),
        normalizedEmail,
        passwordHash,
        phone?.trim() || null,
        role,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Staff account created successfully.",
      staff: {
        id: result.insertId,
        full_name: fullName.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || null,
        role,
        is_active: 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Update staff details
export async function updateStaff(req, res, next) {
  try {
    const { id } = req.params;
    const { fullName, email, phone, role } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID.",
      });
    }

    if (
      typeof fullName !== "string" ||
      fullName.trim().length < 2 ||
      fullName.trim().length > 120 ||
      typeof email !== "string" ||
      email.trim().length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      (role !== "cashier" && role !== "barista") ||
      (phone !== undefined &&
        phone !== null &&
        (typeof phone !== "string" || phone.trim().length > 25))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid staff details.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [staff] = await pool.execute(
      `SELECT id FROM users
       WHERE id = ? AND role IN ('cashier', 'barista')
       LIMIT 1`,
      [id]
    );

    if (staff.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found.",
      });
    }

    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1",
      [normalizedEmail, id]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This email is already in use.",
      });
    }

    await pool.execute(
      `UPDATE users
       SET full_name = ?, email = ?, phone = ?, role = ?
       WHERE id = ? AND role IN ('cashier', 'barista')`,
      [
        fullName.trim(),
        normalizedEmail,
        phone?.trim() || null,
        role,
        id,
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Staff details updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

// Activate or deactivate staff account
export async function updateStaffStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (
      !/^\d+$/.test(id) ||
      typeof isActive !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid staff ID and account status.",
      });
    }

    const [result] = await pool.execute(
      `UPDATE users
       SET is_active = ?
       WHERE id = ? AND role IN ('cashier', 'barista')`,
      [isActive ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Staff account ${isActive ? "activated" : "deactivated"} successfully.`,
    });
  } catch (error) {
    next(error);
  }
}
