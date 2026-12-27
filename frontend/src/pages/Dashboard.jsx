
import {
  Package,
  Truck,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";

import StatCard from "../components/StatCard";
import RecentActivity from "../components/RecentActivity";

function Dashboard() {
  return (
    <div className="space-y-8">

    
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Dashboard
        </h1>

        <p className="text-slate-500 mt-2">
          Here's what's happening with your inventory today.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

        <StatCard
          title="Total Products"
          value="1,240"
          description="Products in your catalog"
          icon={Package}
          color="bg-indigo-100 text-indigo-600"
        />

        <StatCard
          title="Total Suppliers"
          value="48"
          description="Registered suppliers"
          icon={Truck}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Low Stock Items"
          value="12"
          description="Products need restocking"
          icon={AlertTriangle}
          color="bg-orange-100 text-orange-600"
        />

        <StatCard
          title="Purchase Orders"
          value="36"
          description="Orders created"
          icon={ClipboardList}
          color="bg-purple-100 text-purple-600"
        />

      </div>

      
      <RecentActivity />

    </div>
  );
}

export default Dashboard;
