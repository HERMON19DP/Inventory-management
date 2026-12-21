const express = require("express");

const {
  getSuppliers,
  getSupplier,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierStats,
} = require("./supplier.controller");

const {
  supplierIdValidation,
  supplierListValidation,
  supplierCreateValidation,
  supplierUpdateValidation,
} = require("./supplier.validation");

const authenticate = require("../../middleware/auth.middleware");
const authorizeRoles = require("../../middleware/authorize.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

// All supplier routes require authentication.
router.use(authenticate);

// GET /api/suppliers
router.get("/", supplierListValidation, validateRequest, getSuppliers);

router.get("/stats", getSupplierStats);

// GET /api/suppliers/:id
router.get("/:id", supplierIdValidation, validateRequest, getSupplier);

// POST /api/suppliers
router.post(
  "/",
  authorizeRoles("admin"),
  supplierCreateValidation,
  validateRequest,
  createSupplier,
);

// PUT /api/suppliers/:id
router.put(
  "/:id",
  authorizeRoles("admin"),
  supplierUpdateValidation,
  validateRequest,
  updateSupplier,
);

// DELETE /api/suppliers/:id
router.delete(
  "/:id",
  authorizeRoles("admin"),
  supplierIdValidation,
  validateRequest,
  deleteSupplier,
);

module.exports = router;
