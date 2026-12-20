require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("../src/config/db");

async function createAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required.");
  }

  if (name.length < 2 || name.length > 100) {
    throw new Error("Admin name must be between 2 and 100 characters.");
  }

  if (password.length < 8 || password.length > 128) {
    throw new Error("Admin password must be between 8 and 128 characters.");
  }

  const [existingUsers] = await pool.execute(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [email],
  );

  if (existingUsers.length > 0) {
    throw new Error("An account with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await pool.execute(
    `INSERT INTO users (NAME, email, password, role)
     VALUES (?, ?, ?, 'admin')`,
    [name, email, hashedPassword],
  );

  console.log(`Admin account created successfully: ${email}`);
}

createAdmin()
  .catch((error) => {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
