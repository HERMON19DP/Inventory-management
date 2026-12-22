const alertService = require("./alert.service");

async function getLowStockProducts(req, res, next) {
  try {
    const result = await alertService.getLowStockProducts(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getAlerts(req, res, next) {
  try {
    res
      .status(200)
      .json({ success: true, data: await alertService.getAlerts(req.query) });
  } catch (error) {
    next(error);
  }
}

async function getAlertSummary(req, res, next) {
  try {
    res
      .status(200)
      .json({ success: true, data: await alertService.getAlertSummary() });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getLowStockProducts,
  getAlerts,
  getAlertSummary,
};
