const categoryService = require("./category.service");

async function getCategories(req, res, next) {
  try {
    const result = await categoryService.getCategories(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getCategoryStats(req, res, next) {
  try {
    const stats = await categoryService.getCategoryStats();
    res.status(200).json({ success: true, data: { stats } });
  } catch (error) {
    next(error);
  }
}

async function getCategory(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      data: await categoryService.getCategoryDetails(req.params.id, req.query),
    });
  } catch (error) {
    next(error);
  }
}

async function updateCategoryStatus(req, res, next) {
  try {
    const category = await categoryService.updateCategoryStatus(
      req.params.id,
      req.body.is_active,
    );
    res.status(200).json({
      success: true,
      message: "Category status updated successfully.",
      data: { category },
    });
  } catch (error) {
    next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const category = await categoryService.createCategory(req.body);

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: { category },
    });
  } catch (error) {
    next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const category = await categoryService.updateCategory(
      req.params.id,
      req.body,
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: { category },
    });
  } catch (error) {
    next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    await categoryService.deactivateCategory(req.params.id);

    res.status(200).json({
      success: true,
      message: "Category deactivated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCategories,
  getCategoryStats,
  getCategory,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
};
