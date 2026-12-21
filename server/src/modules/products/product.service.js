const pool = require("../../config/db");

const PRODUCT_SELECT = `
  SELECT
    p.id,
    p.name,
    p.sku,
    p.category_id,
    c.name AS category_name,
    p.supplier_id,
    s.name AS supplier_name,
    p.purchase_price,
    p.selling_price,
    p.quantity,
    p.min_stock,
    p.is_active,
    p.created_at,
    p.updated_at
  FROM products p
  INNER JOIN categories c ON c.id = p.category_id
  INNER JOIN suppliers s ON s.id = p.supplier_id
`;

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function handleDatabaseError(error) {
  if (error.code === "ER_DUP_ENTRY") {
    error.statusCode = 409;
    error.message = "A product with this SKU already exists.";
  } else if (error.code === "ER_NO_REFERENCED_ROW_2") {
    error.statusCode = 400;
    error.message = "The selected category or supplier does not exist.";
  }

  return error;
}

async function validateReferences(connection, categoryId, supplierId) {
  const [categories] = await connection.execute(
    "SELECT id FROM categories WHERE id = ? AND is_active = TRUE",
    [categoryId],
  );

  if (categories.length === 0) {
    throw createError("Selected category does not exist or is inactive.", 400);
  }

  const [suppliers] = await connection.execute(
    "SELECT id FROM suppliers WHERE id = ? AND is_active = TRUE",
    [supplierId],
  );

  if (suppliers.length === 0) {
    throw createError("Selected supplier does not exist or is inactive.", 400);
  }
}

async function getProducts(filters) {
  const {
    search,
    category,
    supplier,
    status,
    activity = "active",
    page = 1,
    limit = 10,
  } = filters;

  const conditions = [];
  const params = [];

  // Product activity filter.
  if (activity === "active") {
    conditions.push("p.is_active = TRUE");
  } else if (activity === "inactive") {
    conditions.push("p.is_active = FALSE");
  }

  if (search) {
    conditions.push("(p.name LIKE ? OR p.sku LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category) {
    conditions.push("p.category_id = ?");
    params.push(Number(category));
  }

  if (supplier) {
    conditions.push("p.supplier_id = ?");
    params.push(Number(supplier));
  }

  if (status === "low-stock") {
    conditions.push("p.quantity > 0 AND p.quantity <= p.min_stock");
  } else if (status === "out-of-stock") {
    conditions.push("p.quantity = 0");
  } else if (status === "in-stock") {
    conditions.push("p.quantity > p.min_stock");
  }

  const whereClause = conditions.join(" AND ");

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM products p
     WHERE ${whereClause}`,
    params,
  );

  const total = Number(countRows[0].total);
  const offset = (Number(page) - 1) * Number(limit);

  const [products] = await pool.execute(
    `${PRODUCT_SELECT}
     WHERE ${whereClause}
     ORDER BY p.created_at DESC, p.id DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), offset],
  );

  return {
    products,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
}

async function getProductById(id) {
  const [products] = await pool.execute(
    `${PRODUCT_SELECT}
     WHERE p.id = ? AND p.is_active = TRUE
     LIMIT 1`,
    [id],
  );

  if (products.length === 0) {
    throw createError("Product not found.", 404);
  }

  return products[0];
}

async function createProduct(data, userId) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const quantity = data.quantity ?? 0;
    const minStock = data.min_stock ?? 5;

    await validateReferences(connection, data.category_id, data.supplier_id);

    const [result] = await connection.execute(
      `INSERT INTO products (
        NAME,
        sku,
        category_id,
        supplier_id,
        purchase_price,
        selling_price,
        quantity,
        min_stock
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.sku,
        data.category_id,
        data.supplier_id,
        data.purchase_price,
        data.selling_price,
        quantity,
        minStock,
      ],
    );

    // Record initial stock in the same transaction.
    if (quantity > 0) {
      await connection.execute(
        `INSERT INTO stock_transactions (
          product_id,
          user_id,
          transaction_type,
          quantity_change,
          previous_quantity,
          new_quantity,
          notes
        )
        VALUES (?, ?, 'ADJUSTMENT', ?, 0, ?, ?)`,
        [
          result.insertId,
          userId,
          quantity,
          quantity,
          "Initial stock recorded during product creation.",
        ],
      );
    }

    await connection.commit();

    return await getProductById(result.insertId);
  } catch (error) {
    await connection.rollback();
    throw handleDatabaseError(error);
  } finally {
    connection.release();
  }
}

async function updateProduct(id, data) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingProducts] = await connection.execute(
      "SELECT id FROM products WHERE id = ? AND is_active = TRUE",
      [id],
    );

    if (existingProducts.length === 0) {
      throw createError("Product not found.", 404);
    }

    await validateReferences(connection, data.category_id, data.supplier_id);

    await connection.execute(
      `UPDATE products
       SET
         NAME = ?,
         sku = ?,
         category_id = ?,
         supplier_id = ?,
         purchase_price = ?,
         selling_price = ?,
         min_stock = ?
       WHERE id = ? AND is_active = TRUE`,
      [
        data.name,
        data.sku,
        data.category_id,
        data.supplier_id,
        data.purchase_price,
        data.selling_price,
        data.min_stock,
        id,
      ],
    );

    await connection.commit();

    return await getProductById(id);
  } catch (error) {
    await connection.rollback();
    throw handleDatabaseError(error);
  } finally {
    connection.release();
  }
}

async function deactivateProduct(id) {
  const [result] = await pool.execute(
    `UPDATE products
     SET is_active = FALSE
     WHERE id = ? AND is_active = TRUE`,
    [id],
  );

  if (result.affectedRows === 0) {
    throw createError("Product not found or already inactive.", 404);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
};
