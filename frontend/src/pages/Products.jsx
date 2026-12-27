
import { useState, useEffect } from "react";
import { Search, Plus, Download } from "lucide-react";

import api from "../services/api";
import ProductTable from "../components/ProductTable";
import Modal from "../components/Modal";
import ProductForm from "../components/ProductForm";

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products from Spring Boot
  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products", {
        params: {
          page: 0,
          size: 100,
        },
      });

      setProducts(response.data.content);
    } catch (err) {
      setError("Failed to fetch products. Check your backend.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  // Add product
  async function handleAddProduct(product) {
    try {
      await api.post("/products", product);

      setShowModal(false);
      fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to add product."
      );
    }
  }

  // Update product
  async function handleEditProduct(productData) {
    try {
      await api.put(
        `/products/${editingProduct.id}`,
        productData
      );

      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update product."
      );
    }
  }

  // Delete product
  async function handleDeleteProduct(id) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete product."
      );
    }
  }

  // Frontend search
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.sku}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Products
          </h1>

          <p className="text-slate-500 mt-2">
            Manage your product catalog and stock levels.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700 transition shadow-sm"
        >
          <Plus size={20} />
          Add Product
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex justify-between">
          <span>{error}</span>

          <button
            onClick={() => setError("")}
            className="font-semibold"
          >
            ×
          </button>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100">
          <div>
            <h2 className="font-semibold text-slate-800">
              All Products
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              {filteredProducts.length} products found
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <Search size={18} className="text-slate-400" />

              <input
                type="text"
                placeholder="Search name or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent outline-none text-sm w-48"
              />
            </div>

            <button
              className="p-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50"
              title="Export products"
            >
              <Download size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center py-12 text-slate-500">
            Loading products...
          </p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-center py-12 text-slate-500">
            No products found.
          </p>
        ) : (
          <ProductTable
            products={filteredProducts}
            onEdit={setEditingProduct}
            onDelete={handleDeleteProduct}
          />
        )}

        <div className="p-5 border-t border-slate-100 text-sm text-slate-500">
          Showing {filteredProducts.length} products
        </div>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <Modal
          title="Add New Product"
          onClose={() => setShowModal(false)}
        >
          <ProductForm
            onSubmit={handleAddProduct}
            onCancel={() => setShowModal(false)}
          />
        </Modal>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <Modal
          title="Edit Product"
          onClose={() => setEditingProduct(null)}
        >
          <ProductForm
            initialData={editingProduct}
            onSubmit={handleEditProduct}
            onCancel={() => setEditingProduct(null)}
          />
        </Modal>
      )}
    </div>
  );
}

export default Products;
