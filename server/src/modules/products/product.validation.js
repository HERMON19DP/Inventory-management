const { body, param, query } = require("express-validator");

const productIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Product ID must be a positive integer.")
    .toInt(),
];

const productListValidation = [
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

  query("activity")
    .optional()
    .isIn(["active", "inactive", "all"])
    .withMessage("Invalid product activity filter."),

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

const productCreateValidation = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage("Name must be between 2 and 150 characters."),

  body("sku")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("SKU must be between 2 and 80 characters.")
    .toUpperCase(),

  body("category_id")
    .isInt({ min: 1 })
    .withMessage("A valid category ID is required.")
    .toInt(),

  body("supplier_id")
    .isInt({ min: 1 })
    .withMessage("A valid supplier ID is required.")
    .toInt(),

  body("purchase_price")
    .isFloat({ min: 0, max: 99999999.99 })
    .withMessage("Purchase price must be a valid non-negative amount.")
    .toFloat(),

  body("selling_price")
    .isFloat({ min: 0, max: 99999999.99 })
    .withMessage("Selling price must be a valid non-negative amount.")
    .toFloat(),

  body("quantity")
    .optional()
    .isInt({ min: 0, max: 4294967295 })
    .withMessage("Quantity must be a valid non-negative integer.")
    .toInt(),

  body("min_stock")
    .optional()
    .isInt({ min: 0, max: 4294967295 })
    .withMessage("Minimum stock must be a valid non-negative integer.")
    .toInt(),
];

const productUpdateValidation = [
  ...productIdValidation,

  body("quantity")
    .not()
    .exists()
    .withMessage("Use stock management endpoints to change quantity."),

  body("name")
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage("Name must be between 2 and 150 characters."),

  body("sku")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("SKU must be between 2 and 80 characters.")
    .toUpperCase(),

  body("category_id")
    .isInt({ min: 1 })
    .withMessage("A valid category ID is required.")
    .toInt(),

  body("supplier_id")
    .isInt({ min: 1 })
    .withMessage("A valid supplier ID is required.")
    .toInt(),

  body("purchase_price")
    .isFloat({ min: 0, max: 99999999.99 })
    .withMessage("Purchase price must be a valid non-negative amount.")
    .toFloat(),

  body("selling_price")
    .isFloat({ min: 0, max: 99999999.99 })
    .withMessage("Selling price must be a valid non-negative amount.")
    .toFloat(),

  body("min_stock")
    .isInt({ min: 0, max: 4294967295 })
    .withMessage("Minimum stock must be a valid non-negative integer.")
    .toInt(),
];

module.exports = {
  productIdValidation,
  productListValidation,
  productCreateValidation,
  productUpdateValidation,
};
