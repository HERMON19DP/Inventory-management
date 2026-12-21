const pool = require("../../config/db");

async function getDashboardStats() {
  const [rows] = await pool.execute(`
    SELECT
      (SELECT COUNT(*)
       FROM products
       WHERE is_active = TRUE) AS total_products,

      (SELECT COUNT(*)
       FROM suppliers
       WHERE is_active = TRUE) AS total_suppliers,

      (SELECT COALESCE(SUM(quantity), 0)
       FROM products
       WHERE is_active = TRUE) AS total_stock,

      (SELECT COUNT(*)
       FROM products
       WHERE is_active = TRUE
         AND quantity > 0
         AND quantity <= min_stock) AS low_stock_products,

      (SELECT COUNT(*)
       FROM products
       WHERE is_active = TRUE
         AND quantity = 0) AS out_of_stock_products,

      (SELECT COUNT(*)
       FROM products) AS all_products,

      (SELECT COUNT(*)
        FROM products
        WHERE is_active = TRUE) AS active_products
  `);

  const stats = rows[0];

  return {
    total_products: Number(stats.total_products),
    total_suppliers: Number(stats.total_suppliers),
    total_stock: Number(stats.total_stock),
    low_stock_products: Number(stats.low_stock_products),
    out_of_stock_products: Number(stats.out_of_stock_products),
    all_products: Number(stats.all_products),
    active_products: Number(stats.active_products),
  };
}

async function getRecentTransactions(limit = 10) {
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
     ORDER BY st.created_at DESC, st.id DESC
     LIMIT ?`,
    [Number(limit)],
  );

  return transactions;
}

module.exports = {
  getDashboardStats,
  getRecentTransactions,
};
