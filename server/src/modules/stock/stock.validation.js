const { body, query } = require("express-validator");

const MAX_STOCK = 4294967295;

const stockInValidation = [
  body("product_id")
    .isInt({ min: 1 })
    .withMessage("A valid product ID is required.")
    .toInt(),

  body("quantity")
    .isInt({ min: 1, max: MAX_STOCK })
    .withMessage("Quantity must be a positive integer within the stock limit.")
    .toInt(),

  body("notes")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Notes cannot exceed 500 characters."),
];

const stockOutValidation = [...stockInValidation];

const stockAdjustmentValidation = [
  body("product_id")
    .isInt({ min: 1 })
    .withMessage("A valid product ID is required.")
    .toInt(),

  body("new_quantity")
    .isInt({ min: 0, max: MAX_STOCK })
    .withMessage("New quantity must be a valid non-negative integer.")
    .toInt(),

  body("notes")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Notes cannot exceed 500 characters."),
];

const stockHistoryValidation = [
  query("product_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Product ID must be a positive integer.")
    .toInt(),

  query("supplier_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Supplier ID must be a positive integer.")
    .toInt(),

  query("type")
    .optional()
    .isIn(["IN", "OUT", "ADJUSTMENT"])
    .withMessage("Invalid transaction type."),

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
  stockInValidation,
  stockOutValidation,
  stockAdjustmentValidation,
  stockHistoryValidation,
};
