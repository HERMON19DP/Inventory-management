const express = require("express");

const {
  getLowStockProducts,
  getAlerts,
  getAlertSummary,
} = require("./alert.controller");

const {
  lowStockValidation,
  alertListValidation,
} = require("./alert.validation");

const authenticate = require("../../middleware/auth.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

router.use(authenticate);

router.get("/summary", getAlertSummary);
router.get("/", alertListValidation, validateRequest, getAlerts);

router.get(
  "/low-stock",
  lowStockValidation,
  validateRequest,
  getLowStockProducts,
);

module.exports = router;
