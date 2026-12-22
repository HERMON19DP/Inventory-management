const authService = require("./auth.service");

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const result = await authService.loginUser(email, password);

    if (!result) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;

    const result = await authService.refreshUserTokens(refreshToken);

    if (!result) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

function logout(req, res) {
  return res.status(200).json({
    success: true,
    message: "Logout successful. Clear stored tokens on the client.",
  });
}

function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
}

async function updateCurrentUser(req, res, next) {
  try {
    const user = await authService.updateCurrentUserName(
      req.user.id,
      req.body.name,
    );
    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const user = await authService.registerStaffUser({
      name,
      email,
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Staff account created successfully.",
      data: {
        user,
      },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    next(error);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  getCurrentUser,
  updateCurrentUser,
};
