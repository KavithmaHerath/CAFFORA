
import { Router } from "express";

import {
  register,
  login,
  getCurrentUser,
} from "../controllers/auth.controller.js";

import {
  authenticate,
} from "../middleware/auth.middleware.js";

const router = Router();

function validateRegistration(req, res, next) {
  const { fullName, email, password, phone } = req.body;

  if (
    typeof fullName !== "string" ||
    fullName.trim().length < 2 ||
    fullName.trim().length > 120
  ) {
    return res.status(400).json({
      success: false,
      message: "Full name must contain between 2 and 120 characters.",
    });
  }

  if (
    typeof email !== "string" ||
    email.length > 150 ||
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

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > 72
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email and password.",
    });
  }

  next();
}

router.post("/register", validateRegistration, register);
router.post("/login", validateLogin, login);
router.get("/me", authenticate, getCurrentUser);

export default router;
