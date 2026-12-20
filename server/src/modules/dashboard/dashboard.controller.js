const dashboardService = require("./dashboard.service");

async function getDashboardStats(req, res, next) {
  try {
    const stats = await dashboardService.getDashboardStats();

    res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    next(error);
  }
}

async function getRecentTransactions(req, res, next) {
  try {
    const transactions = await dashboardService.getRecentTransactions(
      req.query.limit || 10,
    );

    res.status(200).json({
      success: true,
      data: { transactions },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboardStats,
  getRecentTransactions,
};
