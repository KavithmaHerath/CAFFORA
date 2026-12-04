
import { Router } from "express";

import {
  getAdminCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus,
} from "../controllers/category.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/admin", getAdminCategories);
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.patch("/:id/status", updateCategoryStatus);

export default router;
