import api from "./api";

export async function getProducts(params = {}) {
  const response = await api.get("/products", { params });
  return response.data.data;
}

export async function getProductById(id) {
  const response = await api.get(`/products/${id}`);
  return response.data.data.product;
}

export async function createProduct(productData) {
  const response = await api.post("/products", productData);
  return response.data.data.product;
}

export async function updateProduct(id, productData) {
  const response = await api.put(`/products/${id}`, productData);
  return response.data.data.product;
}

export async function deactivateProduct(id) {
  const response = await api.delete(`/products/${id}`);
  return response.data;
}

export async function getSupplierProducts(supplierId, params = {}) {
  const response = await api.get("/products", {
    params: {
      supplier: supplierId,
      activity: "all",
      page: 1,
      limit: 10,
      ...params,
    },
  });

  return response.data.data;
}
