import api from "./api";

export async function getStockHistory(params = {}) {
  const response = await api.get("/stock/history", { params });
  return response.data.data;
}

export async function stockIn(data) {
  const response = await api.post("/stock/in", data);
  return response.data;
}

export async function stockOut(data) {
  const response = await api.post("/stock/out", data);
  return response.data;
}

export async function adjustStock(data) {
  const response = await api.post("/stock/adjust", data);
  return response.data;
}
