const express = require("express");

const {
  login,
  register,
  refresh,
  logout,
  getCurrentUser,
  updateCurrentUser,
} = require("./auth.controller");

const {
  loginValidation,
  registerValidation,
  updateProfileValidation,
  refreshValidation,
} = require("./auth.validation");

const authenticate = require("../../middleware/auth.middleware");
const authorizeRoles = require("../../middleware/authorize.middleware");
const validateRequest = require("../../middleware/validate.middleware");

const router = express.Router();

// POST /api/auth/register
router.post(
  "/register",
  authenticate,
  authorizeRoles("admin"),
  registerValidation,
  validateRequest,
  register,
);

// POST /api/auth/login
router.post("/login", loginValidation, validateRequest, login);

// POST /api/auth/refresh
router.post("/refresh", refreshValidation, validateRequest, refresh);

// POST /api/auth/logout
router.post("/logout", logout);

// GET /api/auth/me
router.get("/me", authenticate, getCurrentUser);
router.patch(
  "/me",
  authenticate,
  updateProfileValidation,
  validateRequest,
  updateCurrentUser,
);

// Temporary admin authorization test.
router.get(
  "/admin-check",
  authenticate,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin authorization successful.",
    });
  },
);

module.exports = router;
