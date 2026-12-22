const pool = require("../../config/db");

const CATEGORY_SELECT = `SELECT id, name, description, is_active, created_at, updated_at FROM categories`;

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function handleDatabaseError(error) {
  if (error.code === "ER_DUP_ENTRY") {
    error.statusCode = 409;
    error.message = "A category with this name already exists.";
  }
  return error;
}

function buildCategoryConditions({ search, status = "active" }) {
  const conditions = [];
  const params = [];
  if (status === "active") conditions.push("c.is_active = TRUE");
  if (status === "inactive") conditions.push("c.is_active = FALSE");
  if (search) {
    conditions.push("c.name LIKE ?");
    params.push(`%${search}%`);
  }
  return {
    where: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

async function getCategoryStats() {
  const [rows] = await pool.execute(`SELECT COUNT(*) AS total_categories,
    COALESCE(SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END), 0) AS active_categories,
    COALESCE(SUM(CASE WHEN is_active = FALSE THEN 1 ELSE 0 END), 0) AS inactive_categories
    FROM categories`);
  return {
    total_categories: Number(rows[0].total_categories),
    active_categories: Number(rows[0].active_categories),
    inactive_categories: Number(rows[0].inactive_categories),
  };
}

async function getCategories(filters) {
  const { search, status = "active" } = filters;
  const page = Number(filters.page || 1);
  const limit = Number(filters.limit || 10);
  const { where, params } = buildCategoryConditions({ search, status });
  const [[countRow]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM categories c ${where}`,
    params,
  );
  const [categories] = await pool.query(
    `SELECT c.id, c.name, c.description, c.is_active, c.created_at, c.updated_at,
      COUNT(CASE WHEN p.is_active = TRUE THEN p.id END) AS active_product_count
     FROM categories c LEFT JOIN products p ON p.category_id = c.id
     ${where} GROUP BY c.id ORDER BY c.created_at DESC, c.id DESC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit],
  );
  const total = Number(countRow.total);
  return {
    categories,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

async function getCategoryDetails(id, filters = {}) {
  const [categories] = await pool.execute(
    `${CATEGORY_SELECT} WHERE id = ? LIMIT 1`,
    [id],
  );
  if (!categories.length) throw createError("Category not found.", 404);
  const category = categories[0];
  const page = Number(filters.page || 1);
  const limit = Number(filters.limit || 10);
  const search = filters.search?.trim();
  const productConditions = ["p.category_id = ?"];
  const productParams = [id];
  if (search) {
    productConditions.push("(p.name LIKE ? OR p.sku LIKE ?)");
    productParams.push(`%${search}%`, `%${search}%`);
  }
  const productWhere = productConditions.join(" AND ");
  const [[summary]] = await pool.execute(
    `SELECT COUNT(*) AS total_products,
      COALESCE(SUM(CASE WHEN p.is_active = TRUE THEN 1 ELSE 0 END), 0) AS active_products,
      COALESCE(SUM(CASE WHEN p.is_active = FALSE THEN 1 ELSE 0 END), 0) AS inactive_products
     FROM products p WHERE p.category_id = ?`,
    [id],
  );
  const [[countRow]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products p WHERE ${productWhere}`,
    productParams,
  );
  const [products] = await pool.query(
    `SELECT p.id, p.name, p.sku, p.quantity, p.min_stock, p.is_active,
      p.supplier_id, s.name AS supplier_name
     FROM products p LEFT JOIN suppliers s ON s.id = p.supplier_id
     WHERE ${productWhere} ORDER BY p.name ASC, p.id ASC LIMIT ? OFFSET ?`,
    [...productParams, limit, (page - 1) * limit],
  );
  const total = Number(countRow.total);
  return {
    category,
    summary: {
      total_products: Number(summary.total_products),
      active_products: Number(summary.active_products),
      inactive_products: Number(summary.inactive_products),
    },
    products,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

async function getCategoryById(id) {
  const [categories] = await pool.execute(
    `${CATEGORY_SELECT} WHERE id = ? LIMIT 1`,
    [id],
  );
  if (!categories.length) throw createError("Category not found.", 404);
  return categories[0];
}

async function createCategory(data) {
  try {
    const [result] = await pool.execute(
      "INSERT INTO categories (name, description) VALUES (?, ?)",
      [data.name, data.description || null],
    );
    return getCategoryById(result.insertId);
  } catch (error) {
    throw handleDatabaseError(error);
  }
}

async function updateCategory(id, data) {
  try {
    const [existing] = await pool.execute(
      "SELECT id FROM categories WHERE id = ? LIMIT 1",
      [id],
    );
    if (!existing.length) throw createError("Category not found.", 404);
    await pool.execute(
      "UPDATE categories SET name = ?, description = ? WHERE id = ?",
      [data.name, data.description || null, id],
    );
    return getCategoryById(id);
  } catch (error) {
    throw handleDatabaseError(error);
  }
}

async function updateCategoryStatus(id, isActive) {
  const [existing] = await pool.execute(
    "SELECT id, is_active FROM categories WHERE id = ? LIMIT 1",
    [id],
  );
  if (!existing.length) throw createError("Category not found.", 404);
  if ((Number(existing[0].is_active) === 1) !== isActive) {
    await pool.execute("UPDATE categories SET is_active = ? WHERE id = ?", [
      isActive,
      id,
    ]);
  }
  return getCategoryById(id);
}

async function deactivateCategory(id) {
  return updateCategoryStatus(id, false);
}

module.exports = {
  getCategories,
  getCategoryStats,
  getCategoryDetails,
  getCategoryById,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deactivateCategory,
};
