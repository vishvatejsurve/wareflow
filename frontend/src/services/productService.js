
import api from "./api";

const productService = {
  getAll: (page = 0, size = 10) =>
    api.get("/products", {
      params: { page, size },
    }),

  getById: (id) =>
    api.get(`/products/${id}`),

  create: (product) =>
    api.post("/products", product),

  update: (id, product) =>
    api.put(`/products/${id}`, product),

  delete: (id) =>
    api.delete(`/products/${id}`),

  searchByName: (name, page = 0, size = 10) =>
    api.get("/products/search", {
      params: { name, page, size },
    }),
};

export default productService;
