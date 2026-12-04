
import { Router } from "express";

import {
  getCategories,
  getProducts,
  getProductById,
  getAdminProducts,
  createProduct,
  updateProduct,
  updateProductAvailability,
} from "../controllers/product.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

import uploadProductImage from "../middleware/upload.middleware.js";

const router = Router();

// --------------------------------------------------
// PUBLIC ROUTES
// --------------------------------------------------

router.get("/categories", getCategories);
router.get("/", getProducts);

// --------------------------------------------------
// ADMIN ROUTES
// All routes below require admin authentication
// --------------------------------------------------

router.get(
  "/admin/all",
  authenticate,
  authorize("admin"),
  getAdminProducts
);

router.post(
  "/",
  authenticate,
  authorize("admin"),
  uploadProductImage.single("image"),
  createProduct
);

router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  uploadProductImage.single("image"),
  updateProduct
);

router.patch(
  "/:id/availability",
  authenticate,
  authorize("admin"),
  updateProductAvailability
);

// --------------------------------------------------
// PUBLIC SINGLE PRODUCT ROUTE
// Keep this after the specific routes
// --------------------------------------------------

router.get("/:id", getProductById);

export default router;
