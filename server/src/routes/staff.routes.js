
import { Router } from "express";

import {
  getStaff,
  createStaff,
  updateStaff,
  updateStaffStatus,
} from "../controllers/staff.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

// Only admins can access staff management
router.use(authenticate, authorize("admin"));

router.get("/", getStaff);
router.post("/", createStaff);
router.put("/:id", updateStaff);
router.patch("/:id/status", updateStaffStatus);

export default router;
