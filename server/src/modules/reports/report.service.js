const pool = require("../../config/db");

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function buildStockConditions(filters) {
  const { search, categoryId, supplierId, status } = filters;
  const conditions = ["p.is_active = TRUE"];
  const params = [];
  if (search) {
    conditions.push("(p.name LIKE ? OR p.sku LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  if (categoryId) {
    conditions.push("p.category_id = ?");
    params.push(Number(categoryId));
  }
  if (supplierId) {
    conditions.push("p.supplier_id = ?");
    params.push(Number(supplierId));
  }
  if (status === "LOW_STOCK")
    conditions.push("p.quantity > 0 AND p.quantity <= p.min_stock");
  if (status === "OUT_OF_STOCK") conditions.push("p.quantity = 0");
  if (status === "IN_STOCK") conditions.push("p.quantity > p.min_stock");
  return { sql: conditions.join(" AND "), params };
}

const STOCK_SELECT = `
  SELECT p.id, p.name, p.sku, p.category_id, c.name AS category_name,
    p.supplier_id, s.name AS supplier_name, p.purchase_price, p.selling_price,
    p.quantity, p.min_stock,
    CASE WHEN p.quantity = 0 THEN 'OUT_OF_STOCK'
      WHEN p.quantity <= p.min_stock THEN 'LOW_STOCK' ELSE 'IN_STOCK' END AS status
  FROM products p
  INNER JOIN categories c ON c.id = p.category_id
  INNER JOIN suppliers s ON s.id = p.supplier_id`;

async function getCurrentStockReport(filters) {
  const page = Number(filters.page || 1);
  const limit = Number(filters.limit || 20);
  const { sql, params } = buildStockConditions(filters);
  const [[summary]] = await pool.execute(
    `SELECT COUNT(*) AS total_products, COALESCE(SUM(p.quantity), 0) AS total_stock_units,
      COALESCE(SUM(CASE WHEN p.quantity > 0 AND p.quantity <= p.min_stock THEN 1 ELSE 0 END), 0) AS low_stock_products,
      COALESCE(SUM(CASE WHEN p.quantity = 0 THEN 1 ELSE 0 END), 0) AS out_of_stock_products
     FROM products p INNER JOIN categories c ON c.id = p.category_id INNER JOIN suppliers s ON s.id = p.supplier_id WHERE ${sql}`,
    params,
  );
  const [products] = await pool.query(
    `${STOCK_SELECT} WHERE ${sql} ORDER BY p.name ASC, p.id ASC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit],
  );
  const total = Number(summary.total_products);
  return {
    summary: {
      totalProducts: total,
      totalStockUnits: Number(summary.total_stock_units),
      lowStockProducts: Number(summary.low_stock_products),
      outOfStockProducts: Number(summary.out_of_stock_products),
    },
    products,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

async function getCurrentStockForExport(filters) {
  const { sql, params } = buildStockConditions(filters);
  const [products] = await pool.execute(
    `${STOCK_SELECT} WHERE ${sql} ORDER BY p.name ASC, p.id ASC`,
    params,
  );
  return products;
}

function buildHistoryConditions(filters, includeType = true) {
  const { type, startDate, endDate, search, userId } = filters;
  const conditions = [];
  const params = [];
  if (includeType && type && type !== "ALL") {
    conditions.push("st.transaction_type = ?");
    params.push(type);
  }
  if (startDate) {
    conditions.push("st.created_at >= ?");
    params.push(startDate);
  }
  if (endDate) {
    conditions.push("st.created_at < DATE_ADD(?, INTERVAL 1 DAY)");
    params.push(endDate);
  }
  if (search) {
    conditions.push("(p.name LIKE ? OR p.sku LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  if (userId) {
    conditions.push("st.user_id = ?");
    params.push(Number(userId));
  }
  return {
    sql: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

async function getStockHistoryReport(filters) {
  if (
    filters.startDate &&
    filters.endDate &&
    filters.startDate > filters.endDate
  ) {
    throw createError("Start date cannot be later than end date.", 400);
  }
  const page = Number(filters.page || 1);
  const limit = Number(filters.limit || 20);
  const selected = buildHistoryConditions(filters, true);
  // Summary cards keep each movement type measurable even when the table is filtered by one type.
  const summaryFilter = buildHistoryConditions(filters, false);
  const [[summary]] = await pool.execute(
    `SELECT COALESCE(SUM(CASE WHEN st.transaction_type = 'IN' THEN 1 ELSE 0 END), 0) AS stock_in_transactions,
      COALESCE(SUM(CASE WHEN st.transaction_type = 'OUT' THEN 1 ELSE 0 END), 0) AS stock_out_transactions,
      COALESCE(SUM(CASE WHEN st.transaction_type = 'IN' THEN GREATEST(st.quantity_change, 0) ELSE 0 END), 0) AS units_received,
      COALESCE(SUM(CASE WHEN st.transaction_type = 'OUT' THEN ABS(st.quantity_change) ELSE 0 END), 0) AS units_dispatched
     FROM stock_transactions st INNER JOIN products p ON p.id = st.product_id INNER JOIN users u ON u.id = st.user_id ${summaryFilter.sql}`,
    summaryFilter.params,
  );
  const [[countRow]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM stock_transactions st INNER JOIN products p ON p.id = st.product_id INNER JOIN users u ON u.id = st.user_id ${selected.sql}`,
    selected.params,
  );
  const total = Number(countRow.total);
  const [transactions] = await pool.query(
    `SELECT st.id, st.created_at, st.product_id, p.name AS product_name, p.sku,
      st.transaction_type, st.quantity_change, st.previous_quantity, st.new_quantity,
      st.user_id, u.name AS user_name, st.notes
     FROM stock_transactions st INNER JOIN products p ON p.id = st.product_id INNER JOIN users u ON u.id = st.user_id
     ${selected.sql} ORDER BY st.created_at DESC, st.id DESC LIMIT ? OFFSET ?`,
    [...selected.params, limit, (page - 1) * limit],
  );
  return {
    summary: {
      totalStockInTransactions: Number(summary.stock_in_transactions),
      totalStockOutTransactions: Number(summary.stock_out_transactions),
      totalUnitsReceived: Number(summary.units_received),
      totalUnitsDispatched: Number(summary.units_dispatched),
    },
    transactions,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

function escapeCsvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[\u0000-\u0020]*[=+@-]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function generateProductsCsv(products) {
  const rows = [
    [
      "Product ID",
      "Product Name",
      "SKU",
      "Category",
      "Supplier",
      "Purchase Price",
      "Selling Price",
      "Quantity",
      "Minimum Stock",
      "Status",
    ],
    ...products.map((p) => [
      p.id,
      p.name,
      p.sku,
      p.category_name,
      p.supplier_name,
      p.purchase_price,
      p.selling_price,
      p.quantity,
      p.min_stock,
      p.status,
    ]),
  ];
  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
}

module.exports = {
  getCurrentStockReport,
  getCurrentStockForExport,
  getStockHistoryReport,
  generateProductsCsv,
};
