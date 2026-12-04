import pool from "../config/database.js";

// Check whether the backend API is running.
export function getApiHealth(req, res) {
  res.status(200).json({
    success: true,
    message: "BrewHub API is running.",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
}

// Check whether the backend can communicate with MySQL.
export async function getDatabaseHealth(req, res, next) {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      success: true,
      message: "MySQL database connection successful.",
    });
  } catch (error) {
    next(error);
  }
}