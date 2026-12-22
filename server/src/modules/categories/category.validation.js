const { body, param, query } = require("express-validator");

const categoryIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Category ID must be a positive integer.")
    .toInt(),
];

const categoryListValidation = [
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

  query("status")
    .optional()
    .isIn(["active", "inactive", "all"])
    .withMessage("Status must be active, inactive, or all."),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100.")
    .toInt(),
];

const categoryDetailsValidation = [
  ...categoryIdValidation,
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

const categoryCreateValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required.")
    .isLength({ max: 100 })
    .withMessage("Category name cannot exceed 100 characters."),

  body("description")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 255 })
    .withMessage("Description cannot exceed 255 characters."),
];

const categoryUpdateValidation = [
  ...categoryIdValidation,
  ...categoryCreateValidation,
];

const categoryStatusValidation = [
  ...categoryIdValidation,
  body("is_active")
    .isBoolean()
    .withMessage("is_active must be true or false.")
    .toBoolean(),
];

module.exports = {
  categoryIdValidation,
  categoryListValidation,
  categoryDetailsValidation,
  categoryCreateValidation,
  categoryUpdateValidation,
  categoryStatusValidation,
};
