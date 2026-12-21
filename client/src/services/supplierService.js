import api from "./api";

export async function getSuppliers(params = {}) {
  const response = await api.get("/suppliers", { params });
  return response.data.data;
}

export async function getSupplierStats() {
  const response = await api.get("/suppliers/stats");
  return response.data.data;
}

export async function createSupplier(supplierData) {
  const response = await api.post("/suppliers", supplierData);
  return response.data.data;
}

export async function getSupplierById(id) {
  const response = await api.get(`/suppliers/${id}`);
  return response.data.data;
}

export async function updateSupplier(id, supplierData) {
  const response = await api.put(`/suppliers/${id}`, supplierData);
  return response.data.data;
}

export async function deactivateSupplier(id) {
  const response = await api.delete(`/suppliers/${id}`);
  return response.data;
}
