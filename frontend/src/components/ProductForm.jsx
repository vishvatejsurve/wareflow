
import { useState, useEffect } from "react";
import api from "../services/api";

function ProductForm({ onSubmit, onCancel, initialData }) {
  const [suppliers, setSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    sku: initialData?.sku || "",
    description: initialData?.description || "",
    price: initialData?.price ?? "",
    quantity: initialData?.quantity ?? "",
    reorderLevel: initialData?.reorderLevel ?? "",
    supplierId: initialData?.supplierId ?? "",
  });

  useEffect(() => {
    async function fetchSuppliers() {
      try {
        const response = await api.get("/suppliers");
        setSuppliers(response.data);
      } catch (error) {
        console.error("Failed to fetch suppliers:", error);
      } finally {
        setLoadingSuppliers(false);
      }
    }

    fetchSuppliers();
  }, []);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    onSubmit({
      ...formData,
      price: Number(formData.price),
      quantity: Number(formData.quantity),
      reorderLevel: Number(formData.reorderLevel),
      supplierId: Number(formData.supplierId),
    });
  }

  const inputClass =
    "w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {[
        { name: "name", label: "Product Name", type: "text" },
        { name: "sku", label: "SKU", type: "text" },
        { name: "description", label: "Description", type: "text" },
        { name: "price", label: "Price", type: "number" },
        { name: "quantity", label: "Quantity", type: "number" },
        { name: "reorderLevel", label: "Reorder Level", type: "number" },
      ].map((field) => (
        <div key={field.name}>
          <label className="block text-sm font-medium mb-2">
            {field.label}
          </label>

          <input
            name={field.name}
            type={field.type}
            min={field.type === "number" ? "0" : undefined}
            step={field.name === "price" ? "0.01" : undefined}
            value={formData[field.name]}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
      ))}

      {/* Supplier Dropdown */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Supplier
        </label>

        <select
          name="supplierId"
          value={formData.supplierId}
          onChange={handleChange}
          required
          disabled={loadingSuppliers || suppliers.length === 0}
          className={inputClass}
        >
          <option value="">
            {loadingSuppliers
              ? "Loading suppliers..."
              : suppliers.length === 0
              ? "No suppliers available"
              : "Select Supplier"}
          </option>

          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>
              {supplier.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-xl border hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loadingSuppliers || suppliers.length === 0}
          className="px-5 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {initialData ? "Update Product" : "Add Product"}
        </button>
      </div>
    </form>
  );
}

export default ProductForm;
