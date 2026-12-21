import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Package,
  Boxes,
  AlertTriangle,
  CircleX,
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";

import StockInModal from "../components/stock/StockInModal";
import StockOutModal from "../components/stock/StockOutModal";
import StockAdjustmentModal from "../components/stock/StockAdjustmentModal";

import { getDashboardStats } from "../services/dashboardService";
import { useAuth } from "../context/useAuth";
import StockHistoryTable from "../components/stock/StockHistoryTable";

const numberFormatter = new Intl.NumberFormat("en-IN");

export default function StockOperationsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [statsRetry, setStatsRetry] = useState(0);
  const [historyRetry, setHistoryRetry] = useState(0);

  const [showStockInModal, setShowStockInModal] = useState(false);
  const [showStockOutModal, setShowStockOutModal] = useState(false);
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const routeOperation = location.state?.operation;
  const stockInModalOpen = showStockInModal || routeOperation === "stock-in";
  const stockOutModalOpen = showStockOutModal || routeOperation === "stock-out";
  const activeRestockProductId = routeOperation === "stock-in" && location.state?.productId
    ? String(location.state.productId)
    : "";

  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  function clearNavigationOperation() {
    if (routeOperation === "stock-in" || routeOperation === "stock-out") {
      navigate(location.pathname, { replace: true, state: null });
    }
  }

  function closeStockInModal() {
    setShowStockInModal(false);
    clearNavigationOperation();
  }

  function closeStockOutModal() {
    setShowStockOutModal(false);
    clearNavigationOperation();
  }

  // Fetch inventory overview statistics.
  useEffect(() => {
    let cancelled = false;

    async function fetchStats() {
      setStatsLoading(true);
      setStatsError("");

      try {
        const data = await getDashboardStats();

        if (!cancelled) {
          setStats(data);
        }
      } catch (error) {
        if (!cancelled) {
          setStatsError(
            error.response?.data?.message ||
              "Unable to load inventory statistics.",
          );
        }
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
        }
      }
    }

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, [statsRetry]);

  // Inventory overview cards.
  const statCards = [
    {
      title: "Total Products",
      value: stats?.total_products,
      description: "Active products in inventory",
      icon: Package,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Available Stock",
      value: stats?.total_stock,
      description: "Total units currently available",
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
  ];

  // Refresh overview after a successful stock operation.
  function refreshInventory() {
    setStatsRetry((count) => count + 1);
    setHistoryRetry((count) => count + 1);
    window.dispatchEvent(new Event("stockflow:stock-updated"));
  }

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section>
        <h2 className="page-title">
          Stock Operations
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Monitor inventory levels and manage stock movements.
        </p>
      </section>

      {/* Inventory overview */}
      <section>
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Inventory Overview
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Current stock levels across your inventory.
          </p>
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="mt-5 h-8 w-16 rounded bg-slate-200" />
                <div className="mt-4 h-3 w-36 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : statsError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-medium text-red-700">{statsError}</p>

            <button
              type="button"
              onClick={refreshInventory}
              className="mt-3 rounded-lg bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm ring-1 ring-red-200 transition hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

      {/* Quick stock actions */}
      <section>
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Quick Stock Actions
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Record incoming stock, outgoing stock, or adjust inventory
            quantities.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-4 ${
            isAdmin ? "md:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {/* Stock In */}
          <button
            type="button"
            onClick={() => setShowStockInModal(true)}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-emerald-300 hover:shadow-sm"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ArrowDownToLine size={21} />
            </div>

            <div>
              <h4 className="font-semibold text-slate-900">Stock In</h4>

              <p className="mt-1 text-xs text-slate-500">
                Record incoming inventory
              </p>
            </div>
          </button>

          {/* Stock Out */}
          <button
            type="button"
            onClick={() => setShowStockOutModal(true)}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-amber-300 hover:shadow-sm"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <ArrowUpFromLine size={21} />
            </div>

            <div>
              <h4 className="font-semibold text-slate-900">Stock Out</h4>

              <p className="mt-1 text-xs text-slate-500">
                Record outgoing inventory
              </p>
            </div>
          </button>

          {/* Stock Adjustment - Admin only */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAdjustmentModal(true)}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue-300 hover:shadow-sm"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <SlidersHorizontal size={21} />
              </div>

              <div>
                <h4 className="font-semibold text-slate-900">
                  Stock Adjustment
                </h4>

                <p className="mt-1 text-xs text-slate-500">
                  Correct inventory quantities
                </p>
              </div>
            </button>
          )}
        </div>
      </section>

      {/* Stock transaction history */}
      <StockHistoryTable refreshKey={historyRetry} />

      {/* Stock In modal */}
      {stockInModalOpen && (
        <StockInModal
          initialProductId={activeRestockProductId}
          onClose={closeStockInModal}
          onSuccess={() => {
            closeStockInModal();
            refreshInventory();
          }}
        />
      )}

      {/* Stock Out modal */}
      {stockOutModalOpen && (
        <StockOutModal
          onClose={closeStockOutModal}
          onSuccess={() => {
            closeStockOutModal();
            refreshInventory();
          }}
        />
      )}

      {/* Stock Adjustment modal */}
      {showAdjustmentModal && isAdmin && (
        <StockAdjustmentModal
          onClose={() => setShowAdjustmentModal(false)}
          onSuccess={() => {
            setShowAdjustmentModal(false);
            refreshInventory();
          }}
        />
      )}
    </div>
  );
}
