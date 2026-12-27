
import { Pencil, Trash2 } from "lucide-react";
import StatusBadge from "./StatusBadge";

function ProductTable({ products, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-slate-50 text-slate-500 text-sm">
          <tr>
            <th className="px-6 py-4">Product</th>
            <th className="px-6 py-4">SKU</th>
            <th className="px-6 py-4">Price</th>
            <th className="px-6 py-4">Stock</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {products.map((product) => {
            const status =
              product.quantity === 0
                ? "Out of Stock"
                : product.quantity <= product.reorderLevel
                ? "Low Stock"
                : "In Stock";

            return (
              <tr
                key={product.id}
                className="hover:bg-slate-50 transition"
              >
                <td className="px-6 py-4">
                  <p className="font-medium text-slate-800">
                    {product.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {product.description}
                  </p>
                </td>

                <td className="px-6 py-4 text-slate-600">
                  {product.sku}
                </td>

                <td className="px-6 py-4 text-slate-700">
                  ₹{product.price}
                </td>

                <td className="px-6 py-4 font-medium text-slate-700">
                  {product.quantity}
                </td>

                <td className="px-6 py-4">
                  <StatusBadge status={status} />
                </td>

                <td className="px-6 py-4">
                  <div className="flex gap-3">
                    <button
                      onClick={() => onEdit(product)}
                      className="text-indigo-600 hover:text-indigo-800"
                      title="Edit product"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => onDelete(product.id)}
                      className="text-red-500 hover:text-red-700"
                      title="Delete product"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
