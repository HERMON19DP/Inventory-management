const express = require("express");

const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("./product.controller");

const {
  productIdValidation,
  productListValidation,
  productCreateValidation,
  productUpdateValidation,
} = require("./product.validation");

const authenticate = require("../../middleware/auth.middleware");
const authorizeRoles = require("../../middleware/authorize.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

// All product routes require authentication.
router.use(authenticate);

// GET /api/products
router.get("/", productListValidation, validateRequest, getProducts);

// GET /api/products/:id
router.get("/:id", productIdValidation, validateRequest, getProduct);

// POST /api/products
router.post(
  "/",
  authorizeRoles("admin"),
  productCreateValidation,
  validateRequest,
  createProduct,
);

// PUT /api/products/:id
router.put(
  "/:id",
  authorizeRoles("admin"),
  productUpdateValidation,
  validateRequest,
  updateProduct,
);

// DELETE /api/products/:id
router.delete(
  "/:id",
  authorizeRoles("admin"),
  productIdValidation,
  validateRequest,
  deleteProduct,
);

module.exports = router;
