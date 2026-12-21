import api from "./api";

export async function getLowStockProducts(limit = 5) {
  const response = await api.get("/alerts/low-stock", {
    params: { limit },
  });

  return response.data.data.products;
}
