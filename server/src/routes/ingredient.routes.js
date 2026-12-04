
import { Router } from "express";

import {
  getIngredients,
  createIngredient,
  updateIngredient,
  updateIngredientStock,
} from "../controllers/ingredient.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/", getIngredients);
router.post("/", createIngredient);
router.put("/:id", updateIngredient);
router.patch("/:id/stock", updateIngredientStock);

export default router;
