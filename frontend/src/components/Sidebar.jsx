import {
  LayoutDashboard,
  Package,
  Truck,
  Warehouse,
  ClipboardList,
  Settings,
  Boxes
} from "lucide-react";
import { NavLink } from "react-router-dom";


  const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/" },
  { name: "Products", icon: Package, path: "/products" },
  { name: "Suppliers", icon: Truck, path: "/suppliers" },
  { name: "Inventory", icon: Warehouse, path: "/inventory" },
  { name: "Purchase Orders", icon: ClipboardList, path: "/purchase-orders" },
    ];
function Sidebar()
{
  return(
      <aside className="w-64 min-h-screen bg-slate-950 text-white p-5">
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <Boxes size={24} />
        </div>
        <h1 className="text-2xl font-bold">Wareflow</h1>
      </div>

      <p className="text-xs text-slate-400 uppercase mb-4">
        Main Menu
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            
<NavLink
  key={item.name}
  to={item.path}
  className={({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
      isActive
        ? "bg-indigo-600 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`
  }
>
  <Icon size={20} />
  <span>{item.name}</span>
</NavLink>

          );
        })}
      </nav>

      <div className="mt-10">
        <p className="text-xs text-slate-400 uppercase mb-4">
          Other
        </p>
        <div className="flex items-center gap-3 px-4 py-3 text-slate-300">
          <Settings size={20} />
          <span>Settings</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar