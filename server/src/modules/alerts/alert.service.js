const pool = require("../../config/db");

async function getLowStockProducts(filters) {
  const { search, page = 1, limit = 10 } = filters;

  const conditions = ["p.is_active = TRUE", "p.quantity <= p.min_stock"];

  const params = [];

  if (search) {
    conditions.push("(p.NAME LIKE ? OR p.sku LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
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
    `SELECT
      p.id,
      p.NAME AS name,
      p.sku,
      p.quantity,
      p.min_stock,
      (p.min_stock - p.quantity) AS shortage,
      p.category_id,
      c.name AS category_name,
      p.supplier_id,
      s.name AS supplier_name,
      CASE
        WHEN p.quantity = 0 THEN 'OUT_OF_STOCK'
        ELSE 'LOW_STOCK'
      END AS alert_type
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     INNER JOIN suppliers s ON s.id = p.supplier_id
     WHERE ${whereClause}
     ORDER BY
       CASE WHEN p.quantity = 0 THEN 0 ELSE 1 END,
       (p.min_stock - p.quantity) DESC,
       p.NAME ASC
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

module.exports = {
  getLowStockProducts,
};
