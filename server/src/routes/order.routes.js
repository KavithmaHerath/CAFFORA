
import { Router } from "express";

import { createOrder } from "../controllers/order.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("customer"));

router.post("/", createOrder);

export default router;
