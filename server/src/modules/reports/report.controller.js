const reportService = require("./report.service");

async function getCurrentStockReport(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      data: await reportService.getCurrentStockReport(req.query),
    });
  } catch (error) {
    next(error);
  }
}

async function getStockHistoryReport(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      data: await reportService.getStockHistoryReport(req.query),
    });
  } catch (error) {
    next(error);
  }
}

async function exportProducts(req, res, next) {
  try {
    const products = await reportService.getCurrentStockForExport(req.query);
    const csv = reportService.generateProductsCsv(products);
    const filename = `stockflow-products-${new Date().toISOString().slice(0, 10)}.csv`;
    res.status(200);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(`\uFEFF${csv}`);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCurrentStockReport,
  getStockHistoryReport,
  exportProducts,
};
