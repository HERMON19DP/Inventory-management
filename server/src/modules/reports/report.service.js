const pool = require("../../config/db");

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function buildCurrentStockQuery(filters) {
  const { search, category, supplier, status } = filters;

  const conditions = ["p.is_active = TRUE"];
  const params = [];

  if (search) {
    conditions.push("(p.NAME LIKE ? OR p.sku LIKE ?)");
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

  return {
    whereClause: conditions.join(" AND "),
    params,
  };
}

const CURRENT_STOCK_SELECT = `
  SELECT
    p.id,
    p.NAME AS name,
    p.sku,
    p.category_id,
    c.name AS category_name,
    p.supplier_id,
    s.name AS supplier_name,
    p.purchase_price,
    p.selling_price,
    p.quantity,
    p.min_stock,
    (p.quantity * p.purchase_price) AS inventory_cost,
    (p.quantity * p.selling_price) AS potential_revenue
  FROM products p
  INNER JOIN categories c ON c.id = p.category_id
  INNER JOIN suppliers s ON s.id = p.supplier_id
`;

async function getCurrentStockReport(filters) {
  const { page = 1, limit = 20 } = filters;

  const { whereClause, params } = buildCurrentStockQuery(filters);

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM products p
     WHERE ${whereClause}`,
    params,
  );

  const total = Number(countRows[0].total);
  const offset = (Number(page) - 1) * Number(limit);

  const [products] = await pool.execute(
    `${CURRENT_STOCK_SELECT}
     WHERE ${whereClause}
     ORDER BY p.NAME ASC, p.id ASC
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

async function getCurrentStockForExport(filters) {
  const { whereClause, params } = buildCurrentStockQuery(filters);

  const [products] = await pool.execute(
    `${CURRENT_STOCK_SELECT}
     WHERE ${whereClause}
     ORDER BY p.NAME ASC, p.id ASC`,
    params,
  );

  return products;
}

async function getTransactionReport(filters) {
  const { product_id, type, from, to, page = 1, limit = 20 } = filters;

  if (from && to && from > to) {
    throw createError("From date cannot be later than to date.", 400);
  }

  const conditions = [];
  const params = [];

  if (product_id) {
    conditions.push("st.product_id = ?");
    params.push(Number(product_id));
  }

  if (type) {
    conditions.push("st.transaction_type = ?");
    params.push(type);
  }

  if (from) {
    conditions.push("st.created_at >= ?");
    params.push(from);
  }

  if (to) {
    conditions.push("st.created_at < DATE_ADD(?, INTERVAL 1 DAY)");
    params.push(to);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM stock_transactions st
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

function escapeCsvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);

  // Prevent spreadsheet formula injection from text values.
  if (/^[\u0000-\u0020]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

function generateCurrentStockCsv(products) {
  const headers = [
    "Product ID",
    "Product Name",
    "SKU",
    "Category",
    "Supplier",
    "Purchase Price",
    "Selling Price",
    "Quantity",
    "Minimum Stock",
    "Inventory Cost",
    "Potential Revenue",
  ];

  const rows = products.map((product) => [
    product.id,
    product.name,
    product.sku,
    product.category_name,
    product.supplier_name,
    product.purchase_price,
    product.selling_price,
    product.quantity,
    product.min_stock,
    product.inventory_cost,
    product.potential_revenue,
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");
}

module.exports = {
  getCurrentStockReport,
  getCurrentStockForExport,
  getTransactionReport,
  generateCurrentStockCsv,
};
