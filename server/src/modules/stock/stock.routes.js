const express = require("express");

const {
  stockIn,
  stockOut,
  adjustStock,
  getStockHistory,
} = require("./stock.controller");

const {
  stockInValidation,
  stockOutValidation,
  stockAdjustmentValidation,
  stockHistoryValidation,
} = require("./stock.validation");

const authenticate = require("../../middleware/auth.middleware");
const authorizeRoles = require("../../middleware/authorize.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

// All stock routes require authentication.
router.use(authenticate);

// GET /api/stock/history
router.get(
  "/history",
  stockHistoryValidation,
  validateRequest,
  getStockHistory,
);

// POST /api/stock/in
router.post(
  "/in",
  authorizeRoles("admin", "staff"),
  stockInValidation,
  validateRequest,
  stockIn,
);

// POST /api/stock/out
router.post(
  "/out",
  authorizeRoles("admin", "staff"),
  stockOutValidation,
  validateRequest,
  stockOut,
);

// POST /api/stock/adjust
router.post(
  "/adjust",
  authorizeRoles("admin"),
  stockAdjustmentValidation,
  validateRequest,
  adjustStock,
);

module.exports = router;
