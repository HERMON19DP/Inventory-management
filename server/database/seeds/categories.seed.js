const pool = require("../../src/config/db");

const categories = [
  { name: "Computer Accessories", description: "Accessories for desktop and laptop computers" },
  { name: "Laptops and Computers", description: "Business laptops, desktops, and computer systems" },
  { name: "Printers and Scanners", description: "Printers, scanners, and document imaging equipment" },
  { name: "Cables and Connectors", description: "Data, display, power cables, and connectors" },
  { name: "Power and UPS Equipment", description: "Power protection, UPS units, and backup equipment" },
  { name: "Storage Devices", description: "External storage, memory cards, and portable drives" },
  { name: "Networking Accessories", description: "Networking equipment and connectivity accessories" },
  { name: "Office Electronics", description: "Electronic equipment for offices and workspaces" },
  { name: "Security Equipment", description: "Security cameras and electronic access equipment" },
  { name: "Peripherals", description: "Computer input, output, and connected devices" },
];

async function seedCategories() {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    let inserted = 0;
    let skipped = 0;

    for (const category of categories) {
      const [existing] = await connection.execute(
        "SELECT id FROM categories WHERE name = ? LIMIT 1",
        [category.name],
      );
      if (existing.length) {
        skipped += 1;
        continue;
      }
      await connection.execute(
        "INSERT INTO categories (name, description) VALUES (?, ?)",
        [category.name, category.description],
      );
      inserted += 1;
    }

    const [[countRow]] = await connection.execute("SELECT COUNT(*) AS total FROM categories");
    await connection.commit();
    console.log(`Categories inserted: ${inserted}`);
    console.log(`Categories skipped (already existed): ${skipped}`);
    console.log(`Final category total: ${Number(countRow.total)}`);
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); }
      catch (rollbackError) { console.error("Category seed rollback failed:", rollbackError.message); }
    }
    throw error;
  } finally {
    connection?.release();
    await pool.end();
  }
}

seedCategories().catch((error) => {
  console.error(`Category seeding failed: ${error.message}`);
  process.exitCode = 1;
});
