
import { Router } from "express";

import { getCustomerDashboard } from "../controllers/dashboard.controller.js";
import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

router.get(
  "/customer",
  authenticate,
  authorize("customer"),
  getCustomerDashboard
);

export default router;
