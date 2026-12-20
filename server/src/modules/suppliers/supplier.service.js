const pool = require("../../config/db");

const SUPPLIER_SELECT = `
  SELECT
    id,
    name,
    email,
    phone,
    address,
    is_active,
    created_at,
    updated_at
  FROM suppliers
`;

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function getSuppliers(filters) {
  const { search, page = 1, limit = 10 } = filters;

  const conditions = ["is_active = TRUE"];
  const params = [];

  if (search) {
    conditions.push("(name LIKE ? OR email LIKE ? OR phone LIKE ?)");

    const searchTerm = `%${search}%`;

    params.push(searchTerm, searchTerm, searchTerm);
  }

  const whereClause = conditions.join(" AND ");

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM suppliers
     WHERE ${whereClause}`,
    params,
  );

  const total = Number(countRows[0].total);
  const offset = (Number(page) - 1) * Number(limit);

  const [suppliers] = await pool.execute(
    `${SUPPLIER_SELECT}
     WHERE ${whereClause}
     ORDER BY created_at DESC, id DESC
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
     WHERE id = ? AND is_active = TRUE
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

module.exports = {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deactivateSupplier,
};
