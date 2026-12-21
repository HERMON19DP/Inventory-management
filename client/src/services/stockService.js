import api from "./api";

export async function getStockHistory(params = {}) {
  const response = await api.get("/stock/history", { params });
  return response.data.data;
}
