
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import adminDashboardRoutes from "./routes/admin-dashboard.routes.js";
import baristaRoutes from "./routes/barista.routes.js";
import cashierRoutes from "./routes/cashier.routes.js";
import orderRoutes from "./routes/order.routes.js";
import orderHistoryRoutes from "./routes/order-history.routes.js";
import path from "path";
import categoryRoutes from "./routes/category.routes.js";
import ingredientRoutes from "./routes/ingredient.routes.js";
import staffRoutes from "./routes/staff.routes.js";

import notFound from "./middleware/not-found.middleware.js";
import errorHandler from "./middleware/error.middleware.js";

const app = express();

app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), "uploads"))
);

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json({ limit: "1mb" }));

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to BrewHub API.",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/barista", baristaRoutes);
app.use("/api/cashier", cashierRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/order-history", orderHistoryRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/staff", staffRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
