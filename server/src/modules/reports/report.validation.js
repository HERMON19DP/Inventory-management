const { query } = require("express-validator");

const currentStockValidation = [
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search query cannot exceed 100 characters."),

  query("category")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Category must be a positive integer.")
    .toInt(),

  query("supplier")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Supplier must be a positive integer.")
    .toInt(),

  query("status")
    .optional()
    .isIn(["low-stock", "out-of-stock", "in-stock"])
    .withMessage("Invalid stock status filter."),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer.")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100.")
    .toInt(),
];

const transactionReportValidation = [
  query("product_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Product ID must be a positive integer.")
    .toInt(),

  query("type")
    .optional()
    .isIn(["IN", "OUT", "ADJUSTMENT"])
    .withMessage("Invalid transaction type."),

  query("from")
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("From date must use YYYY-MM-DD format.")
    .isISO8601({ strict: true })
    .withMessage("From date must be a valid date."),

  query("to")
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("To date must use YYYY-MM-DD format.")
    .isISO8601({ strict: true })
    .withMessage("To date must be a valid date."),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer.")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100.")
    .toInt(),
];

module.exports = {
  currentStockValidation,
  transactionReportValidation,
};
