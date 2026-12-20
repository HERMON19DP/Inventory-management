const express = require("express");

const { getLowStockProducts } = require("./alert.controller");

const { lowStockValidation } = require("./alert.validation");

const authenticate = require("../../middleware/auth.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

router.use(authenticate);

router.get(
  "/low-stock",
  lowStockValidation,
  validateRequest,
  getLowStockProducts,
);

module.exports = router;
