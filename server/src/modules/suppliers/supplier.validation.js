const { body, param, query } = require("express-validator");

const supplierIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Supplier ID must be a positive integer.")
    .toInt(),
];

const supplierListValidation = [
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

  query("status")
    .optional()
    .isIn(["active", "inactive", "all"])
    .withMessage("Status must be active, inactive, or all."),
];

const supplierCreateValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Supplier name is required.")
    .isLength({ max: 150 })
    .withMessage("Supplier name cannot exceed 150 characters."),

  body("email")
    .optional({ values: "falsy" })
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address.")
    .isLength({ max: 150 })
    .withMessage("Email cannot exceed 150 characters.")
    .normalizeEmail(),

  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 20 })
    .withMessage("Phone number cannot exceed 20 characters.")
    .matches(/^[0-9+\-()\s]*$/)
    .withMessage("Phone number contains invalid characters."),

  body("address")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 5000 })
    .withMessage("Address cannot exceed 5000 characters."),
];

const supplierUpdateValidation = [
  ...supplierIdValidation,
  ...supplierCreateValidation,
];

module.exports = {
  supplierIdValidation,
  supplierListValidation,
  supplierCreateValidation,
  supplierUpdateValidation,
};
