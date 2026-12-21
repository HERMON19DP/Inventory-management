import api from "./api";

export async function getCategories(params = {}) {
  const response = await api.get("/categories", { params });
  return response.data.data;
}
