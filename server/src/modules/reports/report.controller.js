const reportService = require("./report.service");

async function getCurrentStockReport(req, res, next) {
  try {
    const result = await reportService.getCurrentStockReport(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getTransactionReport(req, res, next) {
  try {
    const result = await reportService.getTransactionReport(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function exportCurrentStock(req, res, next) {
  try {
    const products = await reportService.getCurrentStockForExport(req.query);

    const csv = reportService.generateCurrentStockCsv(products);

    res.status(200);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="products.csv"');

    // UTF-8 BOM improves compatibility with spreadsheet software.
    res.send(`\uFEFF${csv}`);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCurrentStockReport,
  getTransactionReport,
  exportCurrentStock,
};
