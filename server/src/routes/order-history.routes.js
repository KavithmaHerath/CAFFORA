
import { Router } from "express";
import { getCustomerOrderHistory } from "../controllers/order-history.controller.js";
import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("customer"));

router.get("/", getCustomerOrderHistory);

export default router;
