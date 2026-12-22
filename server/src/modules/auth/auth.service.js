const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = require("../../config/db");

function generateAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      tokenType: "access",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "15m",
    },
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      tokenType: "refresh",
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    },
  );
}

function generateTokenPair(user) {
  return {
    accessToken: generateAccessToken(user),
    refreshToken: generateRefreshToken(user),
  };
}

async function loginUser(email, password) {
  const [users] = await pool.execute(
    `SELECT
      id,
      NAME AS name,
      email,
      password,
      role,
      is_active
    FROM users
    WHERE email = ?
    LIMIT 1`,
    [email],
  );

  const user = users[0];

  if (!user || !user.is_active) {
    return null;
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return null;
  }

  const publicUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return {
    user: publicUser,
    ...generateTokenPair(publicUser),
  };
}

async function refreshUserTokens(refreshToken) {
  let decoded;

  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    return null;
  }

  if (decoded.tokenType !== "refresh" || !decoded.sub) {
    return null;
  }

  const [users] = await pool.execute(
    `SELECT
      id,
      NAME AS name,
      email,
      role
    FROM users
    WHERE id = ? AND is_active = TRUE
    LIMIT 1`,
    [decoded.sub],
  );

  const user = users[0];

  if (!user) {
    return null;
  }

  return {
    user,
    ...generateTokenPair(user),
  };
}

async function registerStaffUser({ name, email, password }) {
  const [existingUsers] = await pool.execute(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [email],
  );

  if (existingUsers.length > 0) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const [result] = await pool.execute(
    `INSERT INTO users (NAME, email, password, role)
     VALUES (?, ?, ?, 'staff')`,
    [name, email, hashedPassword],
  );

  return {
    id: result.insertId,
    name,
    email,
    role: "staff",
  };
}

async function updateCurrentUserName(userId, name) {
  await pool.execute(
    "UPDATE users SET NAME = ? WHERE id = ? AND is_active = TRUE",
    [name, userId],
  );
  const [users] = await pool.execute(
    "SELECT id, NAME AS name, email, role, is_active, created_at FROM users WHERE id = ? AND is_active = TRUE LIMIT 1",
    [userId],
  );
  if (!users.length) {
    const error = new Error("Account is unavailable.");
    error.statusCode = 404;
    throw error;
  }
  return users[0];
}

module.exports = {
  loginUser,
  refreshUserTokens,
  registerStaffUser,
  updateCurrentUserName,
};
