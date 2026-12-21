import api from "./api";

export async function getLowStockProducts(limit = 5) {
  const response = await api.get("/alerts/low-stock", {
    params: { limit },
  });

  return response.data.data.products;
}

export async function getAlertSummary() {
  const response = await api.get("/alerts/summary");
  return response.data.data;
}

export async function getAlerts(params = {}) {
  const response = await api.get("/alerts", { params });
  return response.data.data;
}
