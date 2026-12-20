const stockService = require("./stock.service");

async function stockIn(req, res, next) {
  try {
    const transaction = await stockService.stockIn(req.body, req.user.id);

    res.status(201).json({
      success: true,
      message: "Stock added successfully.",
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
}

async function stockOut(req, res, next) {
  try {
    const transaction = await stockService.stockOut(req.body, req.user.id);

    res.status(201).json({
      success: true,
      message: "Stock removed successfully.",
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
}

async function adjustStock(req, res, next) {
  try {
    const transaction = await stockService.adjustStock(req.body, req.user.id);

    res.status(201).json({
      success: true,
      message: "Stock adjusted successfully.",
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
}

async function getStockHistory(req, res, next) {
  try {
    const result = await stockService.getStockHistory(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  stockIn,
  stockOut,
  adjustStock,
  getStockHistory,
};
