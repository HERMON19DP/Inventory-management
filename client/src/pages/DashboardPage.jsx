import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Package,
  PackagePlus,
  Truck,
  AlertTriangle,
  CircleX,
  Boxes,
} from "lucide-react";
import { Link } from "react-router-dom";

import { getDashboardStats } from "../services/dashboardService";
import StatCard from "../components/dashboard/StatCard";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";
import InventoryHealth from "../components/dashboard/InventoryHealth";
import StockAlerts from "../components/dashboard/StockAlerts";
import RecentTransactions from "../components/dashboard/RecentTransactions";

const quickActions = [
  {
    label: "Add Product",
    description: "Add a new product to your inventory",
    icon: PackagePlus,
    to: "/products/new",
  },
  {
    label: "Stock In",
    description: "Record incoming stock",
    icon: ArrowDownToLine,
    to: "/stock/operations",
    state: { operation: "stock-in" },
  },
  {
    label: "Stock Out",
    description: "Record outgoing stock",
    icon: ArrowUpFromLine,
    to: "/stock/operations",
    state: { operation: "stock-out" },
  },
  {
    label: "Add Supplier",
    description: "Register a new supplier",
    icon: Truck,
    to: "/suppliers/new",
  },
];

const numberFormatter = new Intl.NumberFormat("en-IN");

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchStats() {
      setLoading(true);
      setError("");

      try {
        const data = await getDashboardStats();

        if (isMounted) {
          setStats(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard statistics. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchStats();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const statCards = [
    {
      title: "Total Products",
      value: stats?.total_products,
      description: "Active products in your inventory",
      icon: Package,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Available Stock",
      value: stats?.total_stock,
      description: "Total units currently in stock",
      icon: Boxes,
      iconColor: "text-indigo-600",
      iconBackground: "bg-indigo-50",
    },
    {
      title: "Low Stock",
      value: stats?.low_stock_products,
      description: "Products at or below minimum stock",
      icon: AlertTriangle,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
    {
      title: "Out of Stock",
      value: stats?.out_of_stock_products,
      description: "Products with zero available units",
      icon: CircleX,
      iconColor: "text-red-600",
      iconBackground: "bg-red-50",
    },
    {
      title: "Active Suppliers",
      value: stats?.total_suppliers,
      description: "Suppliers currently active",
      icon: Truck,
      iconColor: "text-emerald-600",
      iconBackground: "bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      {/* <section>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here's an overview of your inventory and stock activity.
        </p>
      </section> */}

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Common inventory operations, just a click away.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.label}
                to={action.to}
                state={action.state}
                className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-100">
                  <Icon size={20} />
                </div>

                <h3 className="text-sm font-semibold text-slate-900">
                  {action.label}
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Inventory overview */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Inventory Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            A snapshot of your current inventory.
          </p>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-3 rounded-lg bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm ring-1 ring-red-200 transition hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {statCards.map((card) => (
              <StatCard
                key={card.title}
                {...card}
                value={numberFormatter.format(Number(card.value ?? 0))}
              />
            ))}
          </div>
        )}
      </section>

      {/* Inventory health */}
      {!loading && !error && stats && (
        <section>
          <InventoryHealth stats={stats} />
        </section>
      )}

      {/* Stock alerts */}
      <StockAlerts />

      {/* Recent transactions */}
      <RecentTransactions />
    </div>
  );
}
