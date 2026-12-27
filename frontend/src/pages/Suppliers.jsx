
import { useState } from "react";
import { Search, Plus, Pencil, Trash2, Mail, Phone } from "lucide-react";

import Modal from "../components/Modal";

const sampleSuppliers = [
  {
    id: 1,
    name: "Global Electronics",
    email: "contact@globalelectronics.com",
    phone: "+91 9876543210",
    address: "Mumbai, Maharashtra",
  },
  {
    id: 2,
    name: "Tech Solutions",
    email: "sales@techsolutions.com",
    phone: "+91 9876543211",
    address: "Pune, Maharashtra",
  },
  {
    id: 3,
    name: "Digital Components",
    email: "info@digitalcomponents.com",
    phone: "+91 9876543212",
    address: "Bangalore, Karnataka",
  },
];

function Suppliers() {
  const [suppliers, setSuppliers] = useState(sampleSuppliers);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    address: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (editingSupplier) {
      setSuppliers((prev) =>
        prev.map((supplier) =>
          supplier.id === editingSupplier.id
            ? { ...formData, id: supplier.id }
            : supplier
        )
      );
    } else {
      setSuppliers((prev) => [
        ...prev,
        { ...formData, id: Date.now() },
      ]);
    }

    closeModal();
  }

  function openAddModal() {
    setEditingSupplier(null);
    setFormData(emptyForm);
    setShowModal(true);
  }

  function openEditModal(supplier) {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
    });
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingSupplier(null);
    setFormData(emptyForm);
  }

  function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this supplier?")) {
      return;
    }

    setSuppliers((prev) =>
      prev.filter((supplier) => supplier.id !== id)
    );
  }

  const filteredSuppliers = suppliers.filter((supplier) =>
    `${supplier.name} ${supplier.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const inputClass =
    "w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="space-y-8">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Suppliers
          </h1>
          <p className="text-slate-500 mt-2">
            Manage your supplier relationships.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700 transition"
        >
          <Plus size={20} />
          Add Supplier
        </button>
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100">
          <div>
            <h2 className="font-semibold text-slate-800">
              All Suppliers
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {filteredSuppliers.length} suppliers found
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search suppliers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none text-sm w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-sm">
              <tr>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-800">
                      {supplier.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      ID: {supplier.id}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Mail size={15} />
                      {supplier.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">
                      <Phone size={15} />
                      {supplier.phone}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {supplier.address}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex gap-3">
                      <button
                        onClick={() => openEditModal(supplier)}
                        className="text-indigo-600 hover:text-indigo-800"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => handleDelete(supplier.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredSuppliers.length === 0 && (
            <p className="text-center text-slate-500 py-10">
              No suppliers found.
            </p>
          )}
        </div>

        <div className="p-5 border-t border-slate-100 text-sm text-slate-500">
          Showing {filteredSuppliers.length} suppliers
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <Modal
          title={editingSupplier ? "Edit Supplier" : "Add New Supplier"}
          onClose={closeModal}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { name: "name", label: "Supplier Name", type: "text" },
              { name: "email", label: "Email", type: "email" },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "address", label: "Address", type: "text" },
            ].map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium mb-2">
                  {field.label}
                </label>

                <input
                  name={field.name}
                  type={field.type}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                />
              </div>
            ))}

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded-xl border hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {editingSupplier ? "Update Supplier" : "Add Supplier"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Suppliers;
