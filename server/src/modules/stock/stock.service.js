const pool = require("../../config/db");

const MAX_STOCK = 4294967295;

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function updateStock({
  productId,
  userId,
  transactionType,
  quantity,
  newQuantity,
  notes,
}) {
  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // Lock the product row to prevent concurrent stock modifications.
    const [products] = await connection.execute(
      `SELECT id, NAME AS name, quantity, is_active
       FROM products
       WHERE id = ?
       FOR UPDATE`,
      [productId],
    );

    if (products.length === 0 || !products[0].is_active) {
      throw createError("Product not found or inactive.", 404);
    }

    const product = products[0];
    const previousQuantity = Number(product.quantity);

    let updatedQuantity;
    let quantityChange;

    if (transactionType === "IN") {
      updatedQuantity = previousQuantity + quantity;
      quantityChange = quantity;
    } else if (transactionType === "OUT") {
      if (quantity > previousQuantity) {
        throw createError(
          "Insufficient stock. Stock cannot become negative.",
          400,
        );
      }

      updatedQuantity = previousQuantity - quantity;
      quantityChange = -quantity;
    } else {
      updatedQuantity = newQuantity;
      quantityChange = updatedQuantity - previousQuantity;

      if (quantityChange === 0) {
        throw createError(
          "New quantity is the same as the current stock quantity.",
          400,
        );
      }
    }

    if (
      !Number.isSafeInteger(updatedQuantity) ||
      updatedQuantity < 0 ||
      updatedQuantity > MAX_STOCK
    ) {
      throw createError(
        `Stock quantity must be between 0 and ${MAX_STOCK}.`,
        400,
      );
    }

    // Update product quantity.
    await connection.execute(
      `UPDATE products
       SET quantity = ?
       WHERE id = ?`,
      [updatedQuantity, productId],
    );

    // Record the stock transaction.
    const [transactionResult] = await connection.execute(
      `INSERT INTO stock_transactions (
        product_id,
        user_id,
        transaction_type,
        quantity_change,
        previous_quantity,
        new_quantity,
        notes
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        productId,
        userId,
        transactionType,
        quantityChange,
        previousQuantity,
        updatedQuantity,
        notes || null,
      ],
    );

    await connection.commit();
    transactionStarted = false;

    return {
      transaction_id: transactionResult.insertId,
      product_id: productId,
      product_name: product.name,
      transaction_type: transactionType,
      quantity_change: quantityChange,
      previous_quantity: previousQuantity,
      new_quantity: updatedQuantity,
      notes: notes || null,
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Stock transaction rollback failed:", rollbackError);
      }
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function stockIn(data, userId) {
  return updateStock({
    productId: data.product_id,
    userId,
    transactionType: "IN",
    quantity: data.quantity,
    notes: data.notes,
  });
}

async function stockOut(data, userId) {
  return updateStock({
    productId: data.product_id,
    userId,
    transactionType: "OUT",
    quantity: data.quantity,
    notes: data.notes,
  });
}

async function adjustStock(data, userId) {
  return updateStock({
    productId: data.product_id,
    userId,
    transactionType: "ADJUSTMENT",
    newQuantity: data.new_quantity,
    notes: data.notes,
  });
}

async function getStockHistory(filters) {
  const { product_id, supplier_id, type, page = 1, limit = 20 } = filters;

  const conditions = [];
  const params = [];

  if (product_id) {
    conditions.push("st.product_id = ?");
    params.push(Number(product_id));
  }

  if (supplier_id) {
    conditions.push("p.supplier_id = ?");
    params.push(Number(supplier_id));
  }

  if (type) {
    conditions.push("st.transaction_type = ?");
    params.push(type);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
   FROM stock_transactions st
   INNER JOIN products p ON p.id = st.product_id
   ${whereClause}`,
    params,
  );

  const total = Number(countRows[0].total);
  const offset = (Number(page) - 1) * Number(limit);

  const [transactions] = await pool.execute(
    `SELECT
      st.id,
      st.product_id,
      p.NAME AS product_name,
      p.sku,
      st.user_id,
      u.NAME AS user_name,
      st.transaction_type,
      st.quantity_change,
      st.previous_quantity,
      st.new_quantity,
      st.notes,
      st.created_at
     FROM stock_transactions st
     INNER JOIN products p ON p.id = st.product_id
     INNER JOIN users u ON u.id = st.user_id
     ${whereClause}
     ORDER BY st.created_at DESC, st.id DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), offset],
  );

  return {
    transactions,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
}

module.exports = {
  stockIn,
  stockOut,
  adjustStock,
  getStockHistory,
};
