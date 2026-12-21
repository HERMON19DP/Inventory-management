const pool = require("../../config/db");

const SUPPLIER_SELECT = `
  SELECT
    s.id,
    s.name,
    s.email,
    s.phone,
    s.address,
    s.is_active,
    s.created_at,
    s.updated_at,
    COUNT(p.id) AS product_count,
    COALESCE(
      SUM(
        CASE WHEN p.is_active = TRUE THEN 1 ELSE 0 END
      ),
      0
    ) AS active_product_count
  FROM suppliers s
  LEFT JOIN products p ON p.supplier_id = s.id
`;

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function getSuppliers(filters) {
  const { search, status = "active", page = 1, limit = 10 } = filters;

  const conditions = [];
  const params = [];

  if (status === "active") {
    conditions.push("s.is_active = TRUE");
  } else if (status === "inactive") {
    conditions.push("s.is_active = FALSE");
  }

  if (search) {
    conditions.push("(s.name LIKE ? OR s.email LIKE ? OR s.phone LIKE ?)");

    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM suppliers s
     ${whereClause}`,
    params,
  );

  const total = Number(countRows[0].total);
  const offset = (Number(page) - 1) * Number(limit);

  const [suppliers] = await pool.execute(
    `SELECT
       s.id,
       s.name,
       s.email,
       s.phone,
       s.address,
       s.is_active,
       s.created_at,
       s.updated_at,
       COUNT(p.id) AS product_count,
       SUM(
         CASE WHEN p.is_active = TRUE THEN 1 ELSE 0 END
       ) AS active_product_count
     FROM suppliers s
     LEFT JOIN products p ON p.supplier_id = s.id
     ${whereClause}
     GROUP BY s.id
     ORDER BY s.created_at DESC, s.id DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), offset],
  );

  return {
    suppliers,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
}

async function getSupplierById(id) {
  const [suppliers] = await pool.execute(
    `${SUPPLIER_SELECT}
     WHERE s.id = ?
     GROUP BY s.id
     LIMIT 1`,
    [id],
  );

  if (suppliers.length === 0) {
    throw createError("Supplier not found.", 404);
  }

  return suppliers[0];
}

async function createSupplier(data) {
  const [result] = await pool.execute(
    `INSERT INTO suppliers (
      name,
      email,
      phone,
      address
    )
    VALUES (?, ?, ?, ?)`,
    [data.name, data.email || null, data.phone || null, data.address || null],
  );

  return getSupplierById(result.insertId);
}

async function updateSupplier(id, data) {
  const [existingSuppliers] = await pool.execute(
    `SELECT id
     FROM suppliers
     WHERE id = ? AND is_active = TRUE
     LIMIT 1`,
    [id],
  );

  if (existingSuppliers.length === 0) {
    throw createError("Supplier not found or already inactive.", 404);
  }

  await pool.execute(
    `UPDATE suppliers
     SET
       name = ?,
       email = ?,
       phone = ?,
       address = ?
     WHERE id = ? AND is_active = TRUE`,
    [
      data.name,
      data.email || null,
      data.phone || null,
      data.address || null,
      id,
    ],
  );

  return getSupplierById(id);
}

async function deactivateSupplier(id) {
  const [result] = await pool.execute(
    `UPDATE suppliers
     SET is_active = FALSE
     WHERE id = ? AND is_active = TRUE`,
    [id],
  );

  if (result.affectedRows === 0) {
    throw createError("Supplier not found or already inactive.", 404);
  }
}

async function getSupplierStats() {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS total_suppliers,
      SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END)
        AS active_suppliers,
      SUM(CASE WHEN is_active = FALSE THEN 1 ELSE 0 END)
        AS inactive_suppliers
    FROM suppliers
  `);

  return {
    total_suppliers: Number(rows[0].total_suppliers),
    active_suppliers: Number(rows[0].active_suppliers),
    inactive_suppliers: Number(rows[0].inactive_suppliers),
  };
}

module.exports = {
  getSuppliers,
  getSupplierStats,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deactivateSupplier,
};
