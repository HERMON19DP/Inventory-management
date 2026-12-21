import api from "./api";

export async function getCategories(params = {}) {
  const response = await api.get("/categories", { params });
  return response.data.data;
}

export async function getCategoryById(id, params = {}) {
  const response = await api.get(`/categories/${id}`, { params });
  return response.data.data;
}

export async function getCategoryStats() {
  const response = await api.get("/categories/stats");
  return response.data.data.stats;
}

export async function createCategory(data) {
  const response = await api.post("/categories", data);
  return response.data.data.category;
}

export async function updateCategory(id, data) {
  const response = await api.put(`/categories/${id}`, data);
  return response.data.data.category;
}

export async function updateCategoryStatus(id, is_active) {
  const response = await api.patch(`/categories/${id}/status`, { is_active });
  return response.data.data.category;
}
