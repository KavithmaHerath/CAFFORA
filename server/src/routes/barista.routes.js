import { Router } from "express";

import {
  getBaristaOrders,
  updateOrderStatus,
} from "../controllers/barista.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("barista"));

router.get("/orders", getBaristaOrders);

router.patch("/orders/:id/status", updateOrderStatus);

export default router;