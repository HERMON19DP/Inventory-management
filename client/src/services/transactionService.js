import api from "./api";

export async function getRecentTransactions(limit = 10) {
  const response = await api.get("/dashboard/recent-transactions", {
    params: { limit },
  });

  return response.data.data.transactions;
}
