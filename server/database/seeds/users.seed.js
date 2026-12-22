const bcrypt = require("bcryptjs");

const users = [
  { name: "Admin 02", email: "admin02@stockflow.dev", role: "admin" },
  { name: "Staff Member 01", email: "staff01@stockflow.dev", role: "staff" },
  { name: "Staff Member 02", email: "staff02@stockflow.dev", role: "staff" },
  { name: "Staff Member 03", email: "staff03@stockflow.dev", role: "staff" },
  { name: "Staff Member 04", email: "staff04@stockflow.dev", role: "staff" },
  { name: "Staff Member 05", email: "staff05@stockflow.dev", role: "staff" },
  { name: "Staff Member 06", email: "staff06@stockflow.dev", role: "staff" },
  { name: "Staff Member 07", email: "staff07@stockflow.dev", role: "staff" },
];

async function seedUsers() {
  // if (process.env.NODE_ENV === "production") {
  //   throw new Error("The development user seeder cannot run in production.");
  // }

  // Requiring the shared pool loads the project's existing dotenv configuration.
  const pool = require("../../src/config/db");
  let connection;

  try {
    const password = process.env.SEED_USER_PASSWORD;
    if (!password || password.length < 8 || password.length > 128) {
      throw new Error(
        "SEED_USER_PASSWORD must be set and contain 8 to 128 characters.",
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    connection = await pool.getConnection();
    await connection.beginTransaction();

    let inserted = 0;
    let skipped = 0;

    for (const user of users) {
      const [existing] = await connection.execute(
        "SELECT id FROM users WHERE email = ? LIMIT 1",
        [user.email],
      );

      if (existing.length > 0) {
        skipped += 1;
        continue;
      }

      await connection.execute(
        "INSERT INTO users (NAME, email, password, role) VALUES (?, ?, ?, ?)",
        [user.name, user.email, passwordHash, user.role],
      );
      inserted += 1;
    }

    const [roleRows] = await connection.execute(
      "SELECT role, COUNT(*) AS total FROM users GROUP BY role ORDER BY role",
    );
    await connection.commit();

    console.log(`Users inserted: ${inserted}`);
    console.log(`Users skipped (already existed): ${skipped}`);
    console.log("Final role distribution:");
    for (const row of roleRows) {
      console.log(`  ${row.role}: ${Number(row.total)}`);
    }
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("User seed rollback failed:", rollbackError.message);
      }
    }
    throw error;
  } finally {
    connection?.release();
    await pool.end();
  }
}

seedUsers().catch((error) => {
  console.error(`User seeding failed: ${error.message}`);
  process.exitCode = 1;
});
