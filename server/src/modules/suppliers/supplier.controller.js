const supplierService = require("./supplier.service");

async function getSuppliers(req, res, next) {
  try {
    const result = await supplierService.getSuppliers(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getSupplier(req, res, next) {
  try {
    const supplier = await supplierService.getSupplierById(req.params.id);

    res.status(200).json({
      success: true,
      data: { supplier },
    });
  } catch (error) {
    next(error);
  }
}

async function createSupplier(req, res, next) {
  try {
    const supplier = await supplierService.createSupplier(req.body);

    res.status(201).json({
      success: true,
      message: "Supplier created successfully.",
      data: { supplier },
    });
  } catch (error) {
    next(error);
  }
}

async function updateSupplier(req, res, next) {
  try {
    const supplier = await supplierService.updateSupplier(
      req.params.id,
      req.body,
    );

    res.status(200).json({
      success: true,
      message: "Supplier updated successfully.",
      data: { supplier },
    });
  } catch (error) {
    next(error);
  }
}

async function deleteSupplier(req, res, next) {
  try {
    await supplierService.deactivateSupplier(req.params.id);

    res.status(200).json({
      success: true,
      message: "Supplier deactivated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function getSupplierStats(req, res, next) {
  try {
    const stats = await supplierService.getSupplierStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSuppliers,
  getSupplier,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierStats,
};
