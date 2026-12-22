const express = require("express");
const {
  getCurrentStockReport,
  getStockHistoryReport,
  exportProducts,
} = require("./report.controller");
const {
  currentStockValidation,
  stockHistoryValidation,
  exportValidation,
} = require("./report.validation");
const authenticate = require("../../middleware/auth.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();
router.use(authenticate);
router.get(
  "/current-stock",
  currentStockValidation,
  validateRequest,
  getCurrentStockReport,
);
router.get(
  "/stock-history",
  stockHistoryValidation,
  validateRequest,
  getStockHistoryReport,
);
router.get(
  "/export/products",
  exportValidation,
  validateRequest,
  exportProducts,
);

module.exports = router;
