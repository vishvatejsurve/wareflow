
import { useState, useEffect } from "react";
import {
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  Package,
  Pencil,
} from "lucide-react";

import api from "../services/api";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [operation, setOperation] = useState("IN");

  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch products and their inventory history
  async function fetchInventory() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products", {
        params: {
          page: 0,
          size: 100,
        },
      });

      const products = response.data.content;
      setInventory(products);

      // Fetch transaction history for each product
      const historyResults = await Promise.allSettled(
        products.map((product) =>
          api.get(`/inventory/history/${product.id}`)
        )
      );

      const transactions = historyResults.flatMap((result, index) => {
        if (result.status === "fulfilled") {
          return result.value.data.map((transaction) => ({
            ...transaction,
            productName: products[index].name,
          }));
        }

        console.error("Failed to fetch product history:", result.reason);
        return [];
      });

      transactions.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

      setHistory(transactions.slice(0, 10));
    } catch (err) {
      setError("Failed to fetch inventory. Check your backend.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInventory();
  }, []);

  const totalProducts = inventory.length;

  const lowStock = inventory.filter(
    (item) =>
      item.quantity > 0 &&
      item.quantity <= item.reorderLevel
  ).length;

  const outOfStock = inventory.filter(
    (item) => item.quantity === 0
  ).length;

  // Open stock operation modal
  function openModal(type, productId = "") {
    setOperation(type);
    setSelectedProduct(productId ? String(productId) : "");
    setQuantity("");
    setReason("");
    setError("");
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setSelectedProduct("");
    setQuantity("");
    setReason("");
  }

  // Perform stock operation
  async function handleStockUpdate(e) {
    e.preventDefault();

    const productId = Number(selectedProduct);
    const amount = Number(quantity);

    if (
      !productId ||
      !Number.isInteger(amount) ||
      amount < 0 ||
      (operation !== "ADJUST" && amount === 0)
    ) {
      setError("Please select a product and enter a valid quantity.");
      return;
    }

    if (operation === "ADJUST" && !reason.trim()) {
      setError("Please provide a reason for stock adjustment.");
      return;
    }

    if (operation === "OUT") {
      const product = inventory.find(
        (item) => item.id === productId
      );

      if (amount > product.quantity) {
        setError("Not enough stock available.");
        return;
      }
    }

    try {
      setSaving(true);
      setError("");

      if (operation === "IN" || operation === "OUT") {
        await api.post(`/inventory/${operation === "IN" ? "in" : "out"}`, {
          productId,
          quantity: amount,
          reason: reason.trim(),
        });
      } else {
        await api.put(
          `/inventory/adjust/${productId}`,
          null,
          {
            params: {
              actualQuantity: amount,
              reason: reason.trim(),
            },
          }
        );
      }

      closeModal();
      await fetchInventory();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Inventory operation failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // Search products
  const filteredInventory = inventory.filter((item) =>
    `${item.name} ${item.sku}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Format transaction type
  function getTransactionLabel(type) {
    switch (type) {
      case "STOCK_IN":
        return "Stock In";
      case "STOCK_OUT":
        return "Stock Out";
      default:
        return type.replaceAll("_", " ");
    }
  }

  function getTransactionAmount(item) {
    const amount = Number(item.quantityChange);

    if (item.transactionType === "STOCK_IN") {
      return `+${Math.abs(amount)}`;
    }

    if (item.transactionType === "STOCK_OUT") {
      return `-${Math.abs(amount)}`;
    }

    return amount > 0 ? `+${amount}` : amount;
  }

  function getTransactionColor(type) {
    if (type === "STOCK_IN") {
      return "text-emerald-600";
    }

    if (type === "STOCK_OUT") {
      return "text-orange-600";
    }

    return "text-indigo-600";
  }

  return (
    <div className="space-y-8">
      {/* Heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Inventory
        </h1>

        <p className="text-slate-500 mt-2">
          Monitor stock levels and manage inventory movements.
        </p>
      </div>

      {/* Error Message */}
      {error && !showModal && (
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

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">Total Products</p>
            <Package className="text-indigo-600" />
          </div>

          <h2 className="text-3xl font-bold mt-4">
            {totalProducts}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <p className="text-sm text-slate-500">Low Stock</p>

          <h2 className="text-3xl font-bold text-amber-600 mt-4">
            {lowStock}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <p className="text-sm text-slate-500">Out of Stock</p>

          <h2 className="text-3xl font-bold text-red-600 mt-4">
            {outOfStock}
          </h2>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="font-semibold text-slate-800">
              Stock Overview
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Current stock for all products
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 border rounded-xl px-3 py-2">
              <Search size={18} className="text-slate-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product..."
                className="outline-none text-sm w-40"
              />
            </div>

            <button
              onClick={() => openModal("IN")}
              className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700"
            >
              <ArrowDownToLine size={18} />
              Stock In
            </button>

            <button
              onClick={() => openModal("OUT")}
              className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-xl hover:bg-orange-700"
            >
              <ArrowUpFromLine size={18} />
              Stock Out
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center py-12 text-slate-500">
            Loading inventory...
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">SKU</th>
                  <th className="px-6 py-4">Available Stock</th>
                  <th className="px-6 py-4">Reorder Level</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredInventory.map((item) => {
                  const status =
                    item.quantity === 0
                      ? "Out of Stock"
                      : item.quantity <= item.reorderLevel
                      ? "Low Stock"
                      : "In Stock";

                  return (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-800">
                        {item.name}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {item.sku}
                      </td>

                      <td className="px-6 py-4 font-semibold">
                        {item.quantity}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {item.reorderLevel}
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={status} />
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() => openModal("ADJUST", item.id)}
                          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                        >
                          <Pencil size={16} />
                          Adjust
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredInventory.length === 0 && (
              <p className="text-center py-10 text-slate-500">
                No products found.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Inventory History */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <History className="text-indigo-600" />

          <div>
            <h2 className="font-semibold text-slate-800">
              Recent Stock Movements
            </h2>

            <p className="text-sm text-slate-500">
              Latest inventory transactions
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="text-center py-10 text-slate-500">
            No inventory transactions found.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div
                key={item.id}
                className="p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-medium text-slate-800">
                    {item.productName}
                  </p>

                  <p className="text-sm text-slate-500 mt-1">
                    {getTransactionLabel(item.transactionType)}
                    {" · "}
                    {new Date(item.createdAt).toLocaleString()}
                  </p>

                  {item.reason && (
                    <p className="text-xs text-slate-400 mt-1">
                      {item.reason}
                    </p>
                  )}
                </div>

                <p
                  className={`font-semibold ${getTransactionColor(
                    item.transactionType
                  )}`}
                >
                  {getTransactionAmount(item)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stock Operation Modal */}
      {showModal && (
        <Modal
          title={
            operation === "IN"
              ? "Add Stock"
              : operation === "OUT"
              ? "Remove Stock"
              : "Adjust Stock"
          }
          onClose={closeModal}
        >
          <form onSubmit={handleStockUpdate} className="space-y-5">
            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {error}
              </p>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                Select Product
              </label>

              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                required
                disabled={operation === "ADJUST"}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
              >
                <option value="">Choose a product</option>

                {inventory.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (Stock: {item.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {operation === "ADJUST"
                  ? "Actual Stock Quantity"
                  : "Quantity"}
              </label>

              <input
                type="number"
                min={operation === "ADJUST" ? "0" : "1"}
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                placeholder={
                  operation === "ADJUST"
                    ? "Enter actual stock"
                    : "Enter quantity"
                }
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Reason {operation === "ADJUST" ? "(Required)" : "(Optional)"}
              </label>

              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required={operation === "ADJUST"}
                placeholder="Enter reason for this operation"
                rows={3}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="px-4 py-2 rounded-xl border hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className={`px-5 py-2 rounded-xl text-white disabled:opacity-50 ${
                  operation === "IN"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : operation === "OUT"
                    ? "bg-orange-600 hover:bg-orange-700"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {saving
                  ? "Processing..."
                  : operation === "IN"
                  ? "Confirm Stock In"
                  : operation === "OUT"
                  ? "Confirm Stock Out"
                  : "Confirm Adjustment"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Inventory;
