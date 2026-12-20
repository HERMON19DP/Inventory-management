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

module.exports = {
  getLowStockProducts,
};
