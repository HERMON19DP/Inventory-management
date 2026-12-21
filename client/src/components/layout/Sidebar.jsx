import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  Truck,
  ArrowLeftRight,
  History,
  AlertTriangle,
  ChartNoAxesCombined,
  Users,
  Settings,
  X,
  Boxes,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const navigation = [
  {
    label: "Overview",
    items: [{ name: "Dashboard", path: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Inventory",
    items: [
      { name: "Products", path: "/products", icon: Package },
      { name: "Categories", path: "/categories", icon: Tags },
      { name: "Suppliers", path: "/suppliers", icon: Truck },
    ],
  },
  {
    label: "Stock Management",
    items: [
      {
        name: "Stock Operations",
        path: "/stock/operations",
        icon: ArrowLeftRight,
      },
      {
        name: "Transaction History",
        path: "/stock/transactions",
        icon: History,
      },
      { name: "Stock Alerts", path: "/stock/alerts", icon: AlertTriangle },
    ],
  },
  {
    label: "Insights",
    items: [{ name: "Reports", path: "/reports", icon: ChartNoAxesCombined }],
  },
  {
    label: "Administration",
    adminOnly: true,
    items: [
      { name: "User Management", path: "/users", icon: Users },
      { name: "Settings", path: "/settings", icon: Settings },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col
          border-r border-slate-200 bg-white
          transition-transform duration-200
          lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-blue-600 p-2 text-white">
              <Boxes size={20} />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              StockFlow
            </span>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
          {navigation.map((group) => {
            if (group.adminOnly && user?.role !== "admin") {
              return null;
            }

            return (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-blue-50 text-blue-700"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          }`
                        }
                      >
                        <Icon size={18} strokeWidth={1.8} />
                        {item.name}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <NavLink
            to="/profile"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user?.name}
              </p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
