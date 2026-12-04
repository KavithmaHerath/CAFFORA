
import { Router } from "express";

import {
  getAdminDashboard,
} from "../controllers/admin-dashboard.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

// GET /admin/dashboard?page=1
// GET /admin/dashboard?page=2

router.get(
  "/",
  authenticate,
  authorize("admin"),
  getAdminDashboard
);

export default router;
