
import { Search, Bell, UserCircle } from "lucide-react";

function Navbar() {
  return (
    <header className="h-20 bg-white border-b flex items-center justify-between px-8">
      <div>
        <h2 className="text-xl font-semibold text-slate-800">
          Welcome to Wareflow
        </h2>
        <p className="text-sm text-slate-500">
          Manage your inventory efficiently
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center bg-slate-100 rounded-lg px-3 py-2">
          <Search size={18} className="text-slate-500" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none px-2 w-36 text-sm"
          />
        </div>

        <Bell className="text-slate-600 cursor-pointer" />

        <div className="flex items-center gap-2">
          <UserCircle size={30} className="text-indigo-600" />
          <span className="text-sm font-medium text-slate-700">
            Admin
          </span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
