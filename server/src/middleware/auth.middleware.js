const jwt = require("jsonwebtoken");
const pool = require("../config/db");

async function authenticate(req, res, next) {
  try {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    const token = authorizationHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message:
          error.name === "TokenExpiredError"
            ? "Authentication token has expired."
            : "Invalid authentication token.",
      });
    }

    if (decoded.tokenType !== "access" || !decoded.sub) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    const [users] = await pool.execute(
      `SELECT
        id,
        NAME AS name,
        email,
        role,
        is_active,
        created_at
      FROM users
      WHERE id = ? AND is_active = TRUE
      LIMIT 1`,
      [decoded.sub],
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Account is unavailable.",
      });
    }

    req.user = users[0];

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;
