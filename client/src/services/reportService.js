import api from "./api";

export async function getCurrentStockReport(params = {}) {
  const response = await api.get("/reports/current-stock", { params });
  return response.data.data;
}

export async function getStockHistoryReport(params = {}) {
  const response = await api.get("/reports/stock-history", { params });
  return response.data.data;
}

export async function exportProducts(params = {}) {
  const response = await api.get("/reports/export/products", {
    params,
    responseType: "blob",
  });
  return response;
}
