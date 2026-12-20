const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const notFound = require("./middleware/notFound.middleware");
const errorHandler = require("./middleware/error.middleware");
const authRoutes = require("./modules/auth/auth.routes");
const productRoutes = require("./modules/products/product.routes");
const supplierRoutes = require("./modules/suppliers/supplier.routes");
const categoryRoutes = require("./modules/categories/category.routes");
const stockRoutes = require("./modules/stock/stock.routes");
const dashboardRoutes = require("./modules/dashboard/dashboard.routes");
const alertRoutes = require("./modules/alerts/alert.routes");
const reportRoutes = require("./modules/reports/report.routes");

const app = express();

// Security
app.disable("x-powered-by");
app.use(helmet());

// Cross-origin configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Request parsing
app.use(express.json({ limit: "1mb" }));

// HTTP request logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Inventory API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/reports", reportRoutes);

// 404 handling
app.use(notFound);

// Global error handling
app.use(errorHandler);

module.exports = app;
