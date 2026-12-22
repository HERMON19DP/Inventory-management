const { query } = require("express-validator");

const lowStockValidation = [
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search query cannot exceed 100 characters."),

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

const alertListValidation = [
  ...lowStockValidation,
  query("status")
    .optional()
    .isIn(["ALL", "LOW_STOCK", "OUT_OF_STOCK"])
    .withMessage("Invalid alert status."),
  query("sort")
    .optional()
    .isIn(["severity", "name"])
    .withMessage("Sort must be severity or name."),
];

module.exports = {
  lowStockValidation,
  alertListValidation,
};
