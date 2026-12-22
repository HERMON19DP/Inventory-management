const pool = require("../../src/config/db");

// Categories are restricted to those created by categories.seed.js.
const catalog = [
  ["Computer Accessories", "ErgoPoint", "Wireless Ergonomic Mouse", 680, 1099],
  [
    "Computer Accessories",
    "KeyCraft",
    "Compact Mechanical Keyboard",
    2450,
    3599,
  ],
  [
    "Laptops and Computers",
    "NovaCore",
    "Business Laptop 14 inch",
    42500,
    52999,
  ],
  [
    "Laptops and Computers",
    "VertexPro",
    "Mini Desktop Workstation",
    31800,
    39999,
  ],
  ["Printers and Scanners", "PaperPilot", "Duplex Laser Printer", 11800, 14999],
  [
    "Printers and Scanners",
    "ClearScan",
    "Flatbed Document Scanner",
    7200,
    9499,
  ],
  [
    "Cables and Connectors",
    "LinkForge",
    "USB-C to DisplayPort Cable",
    390,
    699,
  ],
  ["Cables and Connectors", "SignalNest", "Braided HDMI Cable 2m", 280, 499],
  [
    "Power and UPS Equipment",
    "VoltHaven",
    "Line Interactive UPS 1KVA",
    5900,
    7899,
  ],
  [
    "Power and UPS Equipment",
    "GridShield",
    "Surge Protected Power Strip",
    850,
    1299,
  ],
  ["Storage Devices", "DataHarbor", "Portable SSD 1TB", 5400, 6999],
  ["Storage Devices", "MemoryTrail", "USB 3.2 Flash Drive 128GB", 620, 999],
  [
    "Networking Accessories",
    "NetCrest",
    "Gigabit Network Switch 8 Port",
    1850,
    2499,
  ],
  ["Networking Accessories", "CloudLane", "Dual Band WiFi Router", 2300, 3199],
  [
    "Office Electronics",
    "DeskCurrent",
    "Digital Presentation Projector",
    28400,
    34999,
  ],
  ["Office Electronics", "WorkBeam", "LED Desk Lamp with USB Port", 720, 1199],
  ["Security Equipment", "SafeFrame", "Indoor IP Security Camera", 1950, 2799],
  [
    "Security Equipment",
    "WatchTower",
    "Network Video Recorder 8 Channel",
    6800,
    8999,
  ],
  ["Peripherals", "TouchLine", "Full HD Business Webcam", 1650, 2299],
  ["Peripherals", "AudioBridge", "USB Conference Speakerphone", 3850, 4999],
  [
    "Office Electronics",
    "BrightCircuit",
    "Rechargeable Presentation Remote",
    780,
    1299,
  ],
  ["Computer Accessories", "ClickHarbor", "Silent Wireless Mouse", 520, 899],
  [
    "Networking Accessories",
    "PatchWorks",
    "Cat6 Ethernet Patch Cable 5m",
    240,
    399,
  ],
  [
    "Power and UPS Equipment",
    "BackupBay",
    "Sealed Lead Acid UPS Battery",
    2150,
    2899,
  ],
];

const variants = [
  "",
  " Pro",
  " Plus",
  " Business",
  " Compact",
  " Gen 2",
  " Essential",
  " Advanced",
  " Travel",
];

const stockPlans = [
  ...Array(155).fill("healthy"),
  ...Array(44).fill("low"),
  ...Array(24).fill("out"),
  ...Array(20).fill("inactive"),
];

function normalizeName(name) {
  return name.trim().toLocaleLowerCase("en-IN");
}

function buildProducts() {
  return Array.from({ length: 243 }, (_, index) => {
    const [category, brand, baseName, purchase, selling] =
      catalog[index % catalog.length];

    const cycle = Math.floor(index / catalog.length);
    const variation = variants[cycle % variants.length];
    const modelYear = 2024 + (cycle % 3);
    const classification = stockPlans[index];

    const minStock = 5 + (index % 11);

    const quantity =
      classification === "out"
        ? 0
        : classification === "low"
          ? 1 + (index % minStock)
          : minStock + 1 + (index % 70);

    return {
      name: `${brand} ${baseName}${variation} ${modelYear}`,
      sku: `STF-PRD-${String(index + 1).padStart(4, "0")}`,
      category,
      purchase_price: purchase + (cycle % 4) * 35,
      selling_price: selling + (cycle % 4) * 50,
      quantity,
      min_stock: minStock,
      is_active: classification === "inactive" ? 0 : 1,
    };
  });
}

async function seedProducts() {
  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Load categories created by categories.seed.js.
    const [categoryRows] = await connection.execute(
      "SELECT id, name FROM categories",
    );

    const categoryIds = new Map(
      categoryRows.map((row) => [normalizeName(row.name), row.id]),
    );

    // Load active suppliers created by suppliers.seed.js.
    const [supplierRows] = await connection.execute(
      `SELECT id
       FROM suppliers
       WHERE is_active = TRUE
       ORDER BY id ASC`,
    );

    const supplierIds = supplierRows.map((row) => row.id);

    // Validate all catalog categories before inserting products.
    const requiredCategories = [
      ...new Set(catalog.map((product) => product[0])),
    ];

    const missingCategories = requiredCategories.filter(
      (name) => !categoryIds.has(normalizeName(name)),
    );

    if (missingCategories.length > 0) {
      throw new Error(
        `Required categories are missing: ${missingCategories.join(", ")}`,
      );
    }

    if (supplierIds.length === 0) {
      throw new Error("No active suppliers are available for product seeding.");
    }

    const products = buildProducts();

    // Avoid inserting products whose SKUs already exist.
    const [existingRows] = await connection.execute("SELECT sku FROM products");

    const existingSkus = new Set(
      existingRows.map((row) => row.sku.trim().toUpperCase()),
    );

    let inserted = 0;
    let skipped = 0;

    for (let index = 0; index < products.length; index += 1) {
      const product = products[index];
      const normalizedSku = product.sku.toUpperCase();

      if (existingSkus.has(normalizedSku)) {
        skipped += 1;
        continue;
      }

      const categoryId = categoryIds.get(normalizeName(product.category));

      // Distribute products across available active suppliers.
      const supplierId = supplierIds[index % supplierIds.length];

      await connection.execute(
        `INSERT INTO products
          (
            name,
            sku,
            category_id,
            supplier_id,
            purchase_price,
            selling_price,
            quantity,
            min_stock,
            is_active
          )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.name,
          product.sku,
          categoryId,
          supplierId,
          product.purchase_price,
          product.selling_price,
          product.quantity,
          product.min_stock,
          product.is_active,
        ],
      );

      existingSkus.add(normalizedSku);
      inserted += 1;
    }

    const [[summary]] = await connection.execute(`
      SELECT
        COUNT(*) AS total_products,

        SUM(
          CASE WHEN is_active = TRUE THEN 1 ELSE 0 END
        ) AS active_products,

        SUM(
          CASE WHEN is_active = FALSE THEN 1 ELSE 0 END
        ) AS inactive_products,

        SUM(
          CASE
            WHEN is_active = TRUE AND quantity > min_stock
            THEN 1 ELSE 0
          END
        ) AS healthy_stock,

        SUM(
          CASE
            WHEN is_active = TRUE
              AND quantity > 0
              AND quantity <= min_stock
            THEN 1 ELSE 0
          END
        ) AS low_stock,

        SUM(
          CASE
            WHEN is_active = TRUE AND quantity = 0
            THEN 1 ELSE 0
          END
        ) AS out_of_stock

      FROM products
    `);

    await connection.commit();

    console.log(`Products inserted: ${inserted}`);
    console.log(`Products skipped (SKU already existed): ${skipped}`);
    console.log(`Final product count: ${Number(summary.total_products)}`);
    console.log(`Active products: ${Number(summary.active_products)}`);
    console.log(`Inactive products: ${Number(summary.inactive_products)}`);
    console.log(
      `Active healthy-stock products: ${Number(summary.healthy_stock)}`,
    );
    console.log(`Active low-stock products: ${Number(summary.low_stock)}`);
    console.log(
      `Active out-of-stock products: ${Number(summary.out_of_stock)}`,
    );
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Product seed rollback failed:", rollbackError.message);
      }
    }

    throw error;
  } finally {
    connection?.release();
    await pool.end();
  }
}

seedProducts().catch((error) => {
  console.error(`Product seeding failed: ${error.message}`);
  process.exitCode = 1;
});
