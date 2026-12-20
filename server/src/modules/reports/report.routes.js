const express = require("express");

const {
  getCurrentStockReport,
  getTransactionReport,
  exportCurrentStock,
} = require("./report.controller");

const {
  currentStockValidation,
  transactionReportValidation,
} = require("./report.validation");

const authenticate = require("../../middleware/auth.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

router.use(authenticate);

// GET /api/reports/current-stock
router.get(
  "/current-stock",
  currentStockValidation,
  validateRequest,
  getCurrentStockReport,
);

// GET /api/reports/transactions
router.get(
  "/transactions",
  transactionReportValidation,
  validateRequest,
  getTransactionReport,
);

// GET /api/reports/export
router.get(
  "/export",
  currentStockValidation,
  validateRequest,
  exportCurrentStock,
);

module.exports = router;
