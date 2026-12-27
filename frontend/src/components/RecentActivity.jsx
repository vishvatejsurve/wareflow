
import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";

const activities = [
  {
    product: "Wireless Mouse",
    type: "Stock In",
    quantity: "+50",
    date: "Today, 10:30 AM",
    status: "Received",
  },
  {
    product: "Mechanical Keyboard",
    type: "Stock Out",
    quantity: "-12",
    date: "Today, 09:15 AM",
    status: "Completed",
  },
  {
    product: "USB-C Hub",
    type: "Stock In",
    quantity: "+25",
    date: "Yesterday",
    status: "Received",
  },
];

function RecentActivity() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-lg font-semibold text-slate-800">
          Recent Inventory Activity
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Latest stock movements
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {activities.map((activity, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-5 hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-4">
              <div
                className={`p-3 rounded-xl ${
                  activity.type === "Stock In"
                    ? "bg-emerald-100 text-emerald-600"
                    : "bg-orange-100 text-orange-600"
                }`}
              >
                {activity.type === "Stock In" ? (
                  <ArrowDownToLine size={20} />
                ) : (
                  <ArrowUpFromLine size={20} />
                )}
              </div>

              <div>
                <p className="font-medium text-slate-800">
                  {activity.product}
                </p>
                <p className="text-sm text-slate-500">
                  {activity.type} · {activity.date}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p
                className={`font-semibold ${
                  activity.quantity.startsWith("+")
                    ? "text-emerald-600"
                    : "text-orange-600"
                }`}
              >
                {activity.quantity}
              </p>
              <p className="text-xs text-slate-400">
                {activity.status}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecentActivity;
