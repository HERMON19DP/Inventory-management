const { body } = require("express-validator");

const loginValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email address is required.")
    .normalizeEmail(),

  body("password")
    .isString()
    .withMessage("Password must be a string.")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ max: 128 })
    .withMessage("Password is too long."),
];

const refreshValidation = [
  body("refreshToken")
    .isString()
    .withMessage("Refresh token must be a string.")
    .notEmpty()
    .withMessage("Refresh token is required.")
    .isLength({ max: 4096 })
    .withMessage("Invalid refresh token."),
];

const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters."),

  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email address is required.")
    .normalizeEmail(),

  body("password")
    .isString()
    .withMessage("Password must be a string.")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters."),
];

const updateProfileValidation = [
  body("name")
    .isString()
    .withMessage("Name must be text.")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters."),
];

module.exports = {
  loginValidation,
  refreshValidation,
  registerValidation,
  updateProfileValidation,
};
