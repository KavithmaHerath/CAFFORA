
import { Router } from "express";

import {
  getCashierOrders,
  completeCashPayment,
  getCashierReceipt,
} from "../controllers/cashier.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("cashier"));

router.get("/orders", getCashierOrders);

router.patch(
  "/orders/:orderId/payment",
  completeCashPayment
);

// Get receipt after successful payment
router.get(
  "/orders/:orderId/receipt",
  getCashierReceipt
);

export default router;
