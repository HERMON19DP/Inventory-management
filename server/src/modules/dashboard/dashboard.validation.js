const { query } = require("express-validator");

const recentTransactionsValidation = [
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50.")
    .toInt(),
];

module.exports = {
  recentTransactionsValidation,
};
