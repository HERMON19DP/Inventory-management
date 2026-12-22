const { query } = require("express-validator");

const stockFilters = [
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search cannot exceed 100 characters."),
  query("categoryId")
    .optional({ checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("Category ID must be a positive integer.")
    .toInt(),
  query("supplierId")
    .optional({ checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("Supplier ID must be a positive integer.")
    .toInt(),
  query("status")
    .optional({ checkFalsy: true })
    .isIn(["LOW_STOCK", "OUT_OF_STOCK", "IN_STOCK"])
    .withMessage("Invalid stock status."),
];

const pagination = [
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

const currentStockValidation = [...stockFilters, ...pagination];
const exportValidation = stockFilters;
const stockHistoryValidation = [
  query("type")
    .optional()
    .isIn(["ALL", "IN", "OUT", "ADJUSTMENT"])
    .withMessage("Invalid transaction type."),
  query("startDate")
    .optional({ checkFalsy: true })
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .isISO8601({ strict: true })
    .withMessage("Start date must be a valid YYYY-MM-DD date."),
  query("endDate")
    .optional({ checkFalsy: true })
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .isISO8601({ strict: true })
    .withMessage("End date must be a valid YYYY-MM-DD date."),
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search cannot exceed 100 characters."),
  query("userId")
    .optional({ checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("User ID must be a positive integer.")
    .toInt(),
  ...pagination,
];

module.exports = {
  currentStockValidation,
  stockHistoryValidation,
  exportValidation,
};
