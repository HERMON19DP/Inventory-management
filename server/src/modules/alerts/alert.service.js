const pool = require("../../config/db");

function alertConditions({ search, status = "ALL" }) {
  const conditions = ["p.is_active = TRUE", "p.quantity <= p.min_stock"];
  const params = [];
  if (status === "LOW_STOCK") conditions.push("p.quantity > 0");
  if (status === "OUT_OF_STOCK") conditions.push("p.quantity = 0");
  if (search) {
    conditions.push("(p.name LIKE ? OR p.sku LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  return { where: conditions.join(" AND "), params };
}

async function getAlertSummary() {
  const [rows] = await pool.execute(`SELECT
    COALESCE(SUM(CASE WHEN is_active = TRUE AND quantity > 0 AND quantity <= min_stock THEN 1 ELSE 0 END), 0) AS low_stock,
    COALESCE(SUM(CASE WHEN is_active = TRUE AND quantity = 0 THEN 1 ELSE 0 END), 0) AS out_of_stock
    FROM products`);
  const lowStock = Number(rows[0].low_stock);
  const outOfStock = Number(rows[0].out_of_stock);
  return { totalAlerts: lowStock + outOfStock, lowStock, outOfStock };
}

async function getAlerts(filters) {
  const page = Number(filters.page || 1);
  const limit = Number(filters.limit || 10);
  const { where, params } = alertConditions(filters);
  const [[count]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products p WHERE ${where}`,
    params,
  );
  const sort =
    filters.sort === "name"
      ? "p.name ASC, p.id ASC"
      : "CASE WHEN p.quantity = 0 THEN 0 ELSE 1 END, (p.min_stock - p.quantity) DESC, p.name ASC, p.id ASC";
  const [alerts] = await pool.query(
    `SELECT p.id AS productId, p.name, p.sku,
    c.name AS category, p.quantity, p.min_stock AS minimumStock,
    (p.min_stock - p.quantity) AS shortage,
    CASE WHEN p.quantity = 0 THEN 'OUT_OF_STOCK' ELSE 'LOW_STOCK' END AS status
    FROM products p INNER JOIN categories c ON c.id = p.category_id
    WHERE ${where} ORDER BY ${sort} LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit],
  );
  const totalRecords = Number(count.total);
  return {
    alerts,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRecords / limit),
      totalRecords,
      limit,
    },
  };
}

async function getLowStockProducts(filters) {
  const result = await getAlerts({ ...filters, status: "ALL" });
  return {
    products: result.alerts.map((alert) => ({
      id: alert.productId,
      name: alert.name,
      sku: alert.sku,
      quantity: alert.quantity,
      min_stock: alert.minimumStock,
      alert_type: alert.status,
    })),
    pagination: result.pagination,
  };
}

module.exports = { getAlertSummary, getAlerts, getLowStockProducts };
