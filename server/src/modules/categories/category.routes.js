const express = require("express");

const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("./category.controller");

const {
  categoryIdValidation,
  categoryListValidation,
  categoryCreateValidation,
  categoryUpdateValidation,
} = require("./category.validation");

const authenticate = require("../../middleware/auth.middleware");
const authorizeRoles = require("../../middleware/authorize.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

// All category routes require authentication.
router.use(authenticate);

// GET /api/categories
router.get("/", categoryListValidation, validateRequest, getCategories);

// GET /api/categories/:id
router.get("/:id", categoryIdValidation, validateRequest, getCategory);

// POST /api/categories
router.post(
  "/",
  authorizeRoles("admin"),
  categoryCreateValidation,
  validateRequest,
  createCategory,
);

// PUT /api/categories/:id
router.put(
  "/:id",
  authorizeRoles("admin"),
  categoryUpdateValidation,
  validateRequest,
  updateCategory,
);

// DELETE /api/categories/:id
router.delete(
  "/:id",
  authorizeRoles("admin"),
  categoryIdValidation,
  validateRequest,
  deleteCategory,
);

module.exports = router;
