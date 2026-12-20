const pool = require("../../config/db");

const CATEGORY_SELECT = `
  SELECT
    id,
    name,
    description,
    is_active,
    created_at,
    updated_at
  FROM categories
`;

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

async function getCategories(filters) {
  const { search, page = 1, limit = 10 } = filters;

  const conditions = ["is_active = TRUE"];
  const params = [];

  if (search) {
    conditions.push("name LIKE ?");
    params.push(`%${search}%`);
  }

  const whereClause = conditions.join(" AND ");

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM categories
     WHERE ${whereClause}`,
    params,
  );

  const total = Number(countRows[0].total);
  const offset = (Number(page) - 1) * Number(limit);

  const [categories] = await pool.execute(
    `${CATEGORY_SELECT}
     WHERE ${whereClause}
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), offset],
  );

  return {
    categories,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
}

async function getCategoryById(id) {
  const [categories] = await pool.execute(
    `${CATEGORY_SELECT}
     WHERE id = ? AND is_active = TRUE
     LIMIT 1`,
    [id],
  );

  if (categories.length === 0) {
    throw createError("Category not found.", 404);
  }

  return categories[0];
}

async function createCategory(data) {
  try {
    const [result] = await pool.execute(
      `INSERT INTO categories (name, description)
       VALUES (?, ?)`,
      [data.name, data.description || null],
    );

    return await getCategoryById(result.insertId);
  } catch (error) {
    throw handleDatabaseError(error);
  }
}

async function updateCategory(id, data) {
  try {
    const [existingCategories] = await pool.execute(
      `SELECT id
       FROM categories
       WHERE id = ? AND is_active = TRUE
       LIMIT 1`,
      [id],
    );

    if (existingCategories.length === 0) {
      throw createError("Category not found or already inactive.", 404);
    }

    await pool.execute(
      `UPDATE categories
       SET name = ?, description = ?
       WHERE id = ? AND is_active = TRUE`,
      [data.name, data.description || null, id],
    );

    return await getCategoryById(id);
  } catch (error) {
    throw handleDatabaseError(error);
  }
}

async function deactivateCategory(id) {
  const [result] = await pool.execute(
    `UPDATE categories
     SET is_active = FALSE
     WHERE id = ? AND is_active = TRUE`,
    [id],
  );

  if (result.affectedRows === 0) {
    throw createError("Category not found or already inactive.", 404);
  }
}

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deactivateCategory,
};
