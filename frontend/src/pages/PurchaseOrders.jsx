
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  ClipboardList,
  X,
  Trash2,
  Package,
  Truck,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

import api from "../services/api";

const statusStyles = {
  DRAFT: "bg-slate-100 text-slate-700",
  PLACED: "bg-blue-100 text-blue-700",
  PARTIALLY_RECEIVED: "bg-amber-100 text-amber-700",
  RECEIVED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const emptyItem = {
  productId: "",
  quantity: 1,
  unitPrice: "",
};

// Handles both List<T> and Page<T> API responses.
function getArray(responseData) {
  if (Array.isArray(responseData)) return responseData;

  if (Array.isArray(responseData?.content)) {
    return responseData.content;
  }

  if (Array.isArray(responseData?.data)) {
    return responseData.data;
  }

  if (Array.isArray(responseData?.items)) {
    return responseData.items;
  }

  if (Array.isArray(responseData?.results)) {
    return responseData.results;
  }

  return [];
}

function formatCurrency(amount) {
  return Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
}

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    fallback
  );
}

export default function PurchaseOrders() {
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [receiveItems, setReceiveItems] = useState({});

  const [formData, setFormData] = useState({
    supplierId: "",
    items: [{ ...emptyItem }],
  });

  useEffect(() => {
    loadPageData();
  }, []);

  async function loadPageData() {
    setLoading(true);
    setError("");

    await Promise.all([
      fetchOrders(),
      fetchSuppliers(),
      fetchProducts(),
    ]);

    setLoading(false);
  }

  async function fetchOrders() {
    try {
      const response = await api.get("/purchase-orders");

      console.log("Purchase Orders Response:", response.data);

      setOrders(getArray(response.data));
    } catch (err) {
      console.error("Failed to fetch purchase orders:", err);
      setOrders([]);
      setError(
        getErrorMessage(err, "Failed to load purchase orders.")
      );
    }
  }

  async function fetchSuppliers() {
    try {
      const response = await api.get("/suppliers");
      setSuppliers(getArray(response.data));
    } catch (err) {
      console.error("Failed to fetch suppliers:", err);
    }
  }

  async function fetchProducts() {
    try {
      const response = await api.get("/products?page=0&size=100");
      setProducts(getArray(response.data));
    } catch (err) {
      console.error("Failed to fetch products:", err);
    }
  }

  function handleSupplierChange(value) {
    setFormData((prev) => ({
      ...prev,
      supplierId: value,
    }));
  }

  function handleItemChange(index, field, value) {
    setFormData((prev) => {
      const updatedItems = [...prev.items];

      updatedItems[index] = {
        ...updatedItems[index],
        [field]: value,
      };

      if (field === "productId") {
        const product = products.find(
          (p) => String(p.id) === String(value)
        );

        updatedItems[index].unitPrice = product?.price ?? "";
      }

      return {
        ...prev,
        items: updatedItems,
      };
    });
  }

  function addItem() {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { ...emptyItem }],
    }));
  }

  function removeItem(index) {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  }

  const calculatedTotal = formData.items.reduce(
    (total, item) =>
      total +
      Number(item.quantity || 0) *
        Number(item.unitPrice || 0),
    0
  );

  async function handleCreateOrder(event) {
    event.preventDefault();

    if (!formData.supplierId) {
      alert("Please select a supplier.");
      return;
    }

    if (
      formData.items.length === 0 ||
      formData.items.some(
        (item) =>
          !item.productId ||
          Number(item.quantity) <= 0 ||
          Number(item.unitPrice) <= 0
      )
    ) {
      alert("Please enter valid product details.");
      return;
    }

    const productIds = formData.items.map((item) =>
      String(item.productId)
    );

    if (new Set(productIds).size !== productIds.length) {
      alert("Please select each product only once.");
      return;
    }

    const requestData = {
      supplierId: Number(formData.supplierId),
      items: formData.items.map((item) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      })),
    };

    try {
      setSaving(true);

      await api.post("/purchase-orders", requestData);

      setShowCreateModal(false);
      setFormData({
        supplierId: "",
        items: [{ ...emptyItem }],
      });

      await fetchOrders();
    } catch (err) {
      alert(
        getErrorMessage(err, "Failed to create purchase order.")
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleViewOrder(orderId) {
    try {
      setError("");

      const response = await api.get(
        `/purchase-orders/${orderId}`
      );

      setSelectedOrder(response.data);

      const initialReceiveItems = {};

      (response.data.items || []).forEach((item) => {
        initialReceiveItems[item.productId] = "";
      });

      setReceiveItems(initialReceiveItems);
    } catch (err) {
      alert(
        getErrorMessage(err, "Failed to load purchase order.")
      );
    }
  }

  async function handlePlaceOrder(orderId) {
    if (!window.confirm("Are you sure you want to place this order?")) {
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        `/purchase-orders/${orderId}/place`
      );

      setSelectedOrder(response.data);
      await fetchOrders();
    } catch (err) {
      alert(
        getErrorMessage(err, "Failed to place purchase order.")
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleReceiveOrder(event) {
    event.preventDefault();

    if (!selectedOrder) return;

    const items = (selectedOrder.items || [])
      .filter((item) => Number(receiveItems[item.productId]) > 0)
      .map((item) => ({
        productId: Number(item.productId),
        receivedQuantity: Number(receiveItems[item.productId]),
      }));

    if (items.length === 0) {
      alert("Enter a received quantity for at least one product.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        `/purchase-orders/${selectedOrder.id}/receive`,
        { items }
      );

      setSelectedOrder(response.data);
      await fetchOrders();

      const updatedReceiveItems = {};

      (response.data.items || []).forEach((item) => {
        updatedReceiveItems[item.productId] = "";
      });

      setReceiveItems(updatedReceiveItems);
    } catch (err) {
      alert(
        getErrorMessage(err, "Failed to receive purchase order.")
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredOrders = (Array.isArray(orders) ? orders : []).filter(
    (order) =>
      `${order.id || ""} ${order.supplierName || ""} ${
        order.status || ""
      }`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) =>
      order.status === "PLACED" ||
      order.status === "PARTIALLY_RECEIVED"
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "RECEIVED"
  ).length;

  const totalValue = orders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Purchase Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage supplier orders and track incoming stock.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Purchase Order
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button
            onClick={loadPageData}
            className="flex items-center gap-2 font-semibold"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={totalOrders}
          icon={<ClipboardList size={20} />}
          color="indigo"
        />

        <StatCard
          title="Pending Orders"
          value={pendingOrders}
          icon={<Truck size={20} />}
          color="amber"
        />

        <StatCard
          title="Completed Orders"
          value={completedOrders}
          icon={<CheckCircle size={20} />}
          color="emerald"
        />

        <StatCard
          title="Total Order Value"
          value={formatCurrency(totalValue)}
          icon={<Package size={20} />}
          color="blue"
        />
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-800">
              All Purchase Orders
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View and manage your purchase orders.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardList
              size={40}
              className="mx-auto text-slate-300"
            />
            <h3 className="mt-3 font-semibold text-slate-700">
              No purchase orders found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create a purchase order to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Order ID</th>
                  <th className="px-6 py-4 font-semibold">Supplier</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Items</th>
                  <th className="px-6 py-4 font-semibold">Total</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      PO-{String(order.id).padStart(3, "0")}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-700">
                      {order.supplierName || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {order.items?.length || 0}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleViewOrder(order.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Purchase Order Modal */}
      {showCreateModal && (
        <ModalWrapper
          title="Create Purchase Order"
          onClose={() => setShowCreateModal(false)}
        >
          <form onSubmit={handleCreateOrder} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Select Supplier
              </label>

              <select
                value={formData.supplierId}
                onChange={(e) => handleSupplierChange(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="">Choose supplier</option>

                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">
                  Order Items
                </h3>

                <button
                  type="button"
                  onClick={addItem}
                  className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  <Plus size={16} />
                  Add Product
                </button>
              </div>

              {formData.items.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-700">
                      Product {index + 1}
                    </span>

                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <select
                      value={item.productId}
                      onChange={(e) =>
                        handleItemChange(
                          index,
                          "productId",
                          e.target.value
                        )
                      }
                      required
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                      <option value="">Select product</option>

                      {products.map((product) => (
                        <option
                          key={product.id}
                          value={product.id}
                          disabled={formData.items.some(
                            (other, otherIndex) =>
                              otherIndex !== index &&
                              String(other.productId) ===
                                String(product.id)
                          )}
                        >
                          {product.name} ({product.sku})
                        </option>
                      ))}
                    </select>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs text-slate-500">
                          Quantity
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                          required
                          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs text-slate-500">
                          Unit Price (₹)
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "unitPrice",
                              e.target.value
                            )
                          }
                          required
                          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="text-right text-sm text-slate-500">
                      Subtotal:{" "}
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(
                          Number(item.quantity || 0) *
                            Number(item.unitPrice || 0)
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <span className="font-semibold text-slate-700">
                Total Amount
              </span>
              <span className="text-lg font-bold text-indigo-600">
                {formatCurrency(calculatedTotal)}
              </span>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? "Creating..." : "Create Order"}
              </button>
            </div>
          </form>
        </ModalWrapper>
      )}

      {/* Purchase Order Details Modal */}
      {selectedOrder && (
        <ModalWrapper
          title={`Purchase Order PO-${String(selectedOrder.id).padStart(
            3,
            "0"
          )}`}
          onClose={() => setSelectedOrder(null)}
        >
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-xs text-slate-500">Supplier</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {selectedOrder.supplierName || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Order Date</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {formatDate(selectedOrder.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedOrder.status} />
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500">Total Amount</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {formatCurrency(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-slate-800">
                Products
              </h3>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Ordered</th>
                      <th className="px-4 py-3">Received</th>
                      <th className="px-4 py-3">Subtotal</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {(selectedOrder.items || []).map((item) => (
                      <tr key={item.productId}>
                        <td className="px-4 py-3 font-medium text-slate-700">
                          {item.productName || `Product ${item.productId}`}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.receivedQuantity || 0}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {formatCurrency(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedOrder.status === "DRAFT" && (
              <div className="flex justify-end border-t border-slate-100 pt-4">
                <button
                  onClick={() => handlePlaceOrder(selectedOrder.id)}
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? "Please wait..." : "Place Order"}
                </button>
              </div>
            )}

            {(selectedOrder.status === "PLACED" ||
              selectedOrder.status === "PARTIALLY_RECEIVED") && (
              <form
                onSubmit={handleReceiveOrder}
                className="space-y-4 border-t border-slate-100 pt-5"
              >
                <div>
                  <h3 className="font-semibold text-slate-800">
                    Receive Products
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Enter the quantities received from your supplier.
                  </p>
                </div>

                {(selectedOrder.items || []).map((item) => {
                  const alreadyReceived = item.receivedQuantity || 0;
                  const remaining =
                    item.quantity - alreadyReceived;

                  return (
                    <div
                      key={item.productId}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {item.productName || `Product ${item.productId}`}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Remaining: {remaining} / {item.quantity}
                        </p>
                      </div>

                      <input
                        type="number"
                        min="0"
                        max={remaining}
                        disabled={remaining <= 0}
                        value={receiveItems[item.productId] ?? ""}
                        onChange={(e) =>
                          setReceiveItems((prev) => ({
                            ...prev,
                            [item.productId]: e.target.value,
                          }))
                        }
                        placeholder="Received qty"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-100 sm:w-36"
                      />
                    </div>
                  );
                })}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {saving ? "Receiving..." : "Confirm Received"}
                  </button>
                </div>
              </form>
            )}

            {selectedOrder.status === "RECEIVED" && (
              <div className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
                <CheckCircle size={18} className="mr-2 inline" />
                All products have been received.
              </div>
            )}
          </div>
        </ModalWrapper>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}

function ModalWrapper({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">
            {title}
          </h2>

          <button
            onClick={onClose}
            type="button"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
