import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  CircleX,
  PackageX,
  RefreshCw,
  Search,
} from "lucide-react";
import StatCard from "../components/dashboard/StatCard";
import { getAlerts, getAlertSummary } from "../services/alertService";

const numberFormat = new Intl.NumberFormat("en-IN");
const initialPagination = {
  currentPage: 1,
  totalPages: 0,
  totalRecords: 0,
  limit: 10,
};

export default function StockAlertsPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    totalAlerts: 0,
    lowStock: 0,
    outOfStock: 0,
  });
  const [alerts, setAlerts] = useState([]);
  const [pagination, setPagination] = useState(initialPagination);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [error, setError] = useState("");
  const [summaryError, setSummaryError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    let cancelled = false;
    async function fetchAlerts() {
      setLoading(true);
      setError("");
      try {
        const data = await getAlerts({
          status,
          search: query || undefined,
          page,
          limit: 10,
        });
        if (!cancelled) {
          setAlerts(data.alerts || []);
          setPagination(data.pagination || initialPagination);
        }
      } catch (err) {
        if (!cancelled)
          setError(
            err.response?.data?.message || "Unable to load stock alerts.",
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchAlerts();
    return () => {
      cancelled = true;
    };
  }, [status, query, page, retry]);
  useEffect(() => {
    let cancelled = false;
    async function fetchSummary() {
      setSummaryLoading(true);
      setSummaryError("");
      try {
        const data = await getAlertSummary();
        if (!cancelled) setSummary(data);
      } catch (err) {
        if (!cancelled)
          setSummaryError(
            err.response?.data?.message || "Unable to load alert summary.",
          );
      } finally {
        if (!cancelled) setSummaryLoading(false);
      }
    }
    fetchSummary();
    return () => {
      cancelled = true;
    };
  }, [retry]);
  useEffect(() => {
    const handleStockUpdate = () => setRetry((value) => value + 1);
    window.addEventListener("stockflow:stock-updated", handleStockUpdate);
    return () =>
      window.removeEventListener("stockflow:stock-updated", handleStockUpdate);
  }, []);

  function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    setRetry((value) => value + 1);
    window.setTimeout(() => setRefreshing(false), 500);
  }
  function selectStatus(value) {
    setStatus(value);
    setPage(1);
  }
  const cards = [
    {
      title: "Total Alerts",
      value: numberFormat.format(summary.totalAlerts),
      description: "Products needing attention",
      icon: AlertTriangle,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Low Stock",
      value: numberFormat.format(summary.lowStock),
      description: "At or below minimum stock",
      icon: PackageX,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
    {
      title: "Out of Stock",
      value: numberFormat.format(summary.outOfStock),
      description: "Zero units available",
      icon: CircleX,
      iconColor: "text-red-600",
      iconBackground: "bg-red-50",
    },
  ];
  const filters = [
    ["ALL", "All Alerts"],
    ["LOW_STOCK", "Low Stock"],
    ["OUT_OF_STOCK", "Out of Stock"],
  ];

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">Stock Alerts</h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor inventory levels and stay ahead of stock shortages.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>
      {summaryError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {summaryError}
          <button
            type="button"
            onClick={refresh}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {summaryLoading
            ? cards.map((card) => (
                <div
                  key={card.title}
                  className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-4 w-28 rounded bg-slate-200" />
                  <div className="mt-5 h-8 w-16 rounded bg-slate-200" />
                </div>
              ))
            : cards.map((card) => <StatCard key={card.title} {...card} />)}
        </div>
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search product name or SKU"
              className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {filters.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => selectStatus(value)}
                className={`h-10 rounded-lg px-3 text-sm font-medium ${status === value ? "bg-blue-600 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {error ? (
          <div className="p-8 text-center">
            <p className="font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={refresh}
              className="mt-3 text-sm font-semibold text-blue-600"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 table-header uppercase tracking-wide text-slate-500">
                  <tr>
                    {[
                      "Product",
                      "Category",
                      "Available Stock",
                      "Minimum Stock",
                      "Shortage",
                      "Alert Status",
                      "Actions",
                    ].map((h) => (
                      <th key={h} className="px-5 py-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        {Array.from({ length: 7 }).map((__, j) => (
                          <td key={j} className="px-5 py-5">
                            <div className="h-4 w-20 rounded bg-slate-200" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : alerts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-14 text-center">
                        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                          <AlertTriangle size={22} />
                        </div>
                        <p className="mt-3 font-semibold text-slate-800">
                          {query
                            ? "No products found matching your search."
                            : status === "ALL"
                              ? "All stock levels are healthy. No active alerts at the moment."
                              : `No ${status === "LOW_STOCK" ? "low stock" : "out of stock"} alerts found.`}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    alerts.map((alert) => {
                      const out = alert.status === "OUT_OF_STOCK";
                      const shortage =
                        Number(alert.minimumStock) - Number(alert.quantity);
                      return (
                        <tr
                          key={alert.productId}
                          className="hover:bg-slate-50/70"
                        >
                          <td className="px-5 py-4">
                            <Link
                              to={`/products/${alert.productId}`}
                              className="font-semibold text-slate-900 hover:text-blue-600"
                            >
                              {alert.name}
                            </Link>
                            <p className="mt-1 text-xs text-slate-500">
                              SKU: {alert.sku}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {alert.category}
                          </td>
                          <td className="px-5 py-4 font-medium tabular-nums">
                            {numberFormat.format(alert.quantity)} units
                          </td>
                          <td className="px-5 py-4 tabular-nums text-slate-600">
                            {numberFormat.format(alert.minimumStock)} units
                          </td>
                          <td className="px-5 py-4 font-semibold tabular-nums text-amber-700">
                            {numberFormat.format(shortage)} units
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${out ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}
                            >
                              {out ? "Out of Stock" : "Low Stock"}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  navigate("/stock/operations", {
                                    state: {
                                      operation: "stock-in",
                                      productId: alert.productId,
                                    },
                                  })
                                }
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
                              >
                                <ArrowDownToLine size={14} />
                                Restock
                              </button>
                              <Link
                                to={`/products/${alert.productId}`}
                                className="text-xs font-semibold text-slate-600 hover:text-blue-600"
                              >
                                View
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                {pagination.totalRecords
                  ? `Showing ${(page - 1) * pagination.limit + 1}–${Math.min(page * pagination.limit, pagination.totalRecords)} of ${numberFormat.format(pagination.totalRecords)}`
                  : "Showing 0 alerts"}
              </p>
              <div className="flex items-center justify-end gap-2">
                <span className="mr-2 text-sm text-slate-500">
                  Page {pagination.totalPages ? page : 0} of{" "}
                  {pagination.totalPages}
                </span>
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((v) => Math.max(1, v - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={
                    !pagination.totalPages ||
                    page >= pagination.totalPages ||
                    loading
                  }
                  onClick={() =>
                    setPage((v) => Math.min(pagination.totalPages, v + 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
