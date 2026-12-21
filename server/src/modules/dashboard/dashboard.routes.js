const express = require("express");

const {
  getDashboardStats,
  getRecentTransactions,
} = require("./dashboard.controller");

const authenticate = require("../../middleware/auth.middleware");
const { recentTransactionsValidation } = require("./dashboard.validation");

const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

router.use(authenticate);

router.get("/stats", getDashboardStats);

router.get(
  "/recent-transactions",
  recentTransactionsValidation,
  validateRequest,
  getRecentTransactions,
);

module.exports = router;
