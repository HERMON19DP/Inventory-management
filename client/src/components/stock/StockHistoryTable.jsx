import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
  History,
  ChevronLeft,
  ChevronRight,
  Search,
  RotateCcw,
  Eye,
  X,
} from "lucide-react";
import { getStockHistory } from "../../services/stockService";
import { getSuppliers } from "../../services/supplierService";

const numberFormatter = new Intl.NumberFormat("en-IN");
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}
function getTransactionStyle(type) {
  if (type === "IN")
    return {
      label: "Stock In",
      className: "bg-emerald-50 text-emerald-700",
      icon: ArrowDownToLine,
    };
  if (type === "OUT")
    return {
      label: "Stock Out",
      className: "bg-amber-50 text-amber-700",
      icon: ArrowUpFromLine,
    };
  if (type === "ADJUSTMENT")
    return {
      label: "Adjustment",
      className: "bg-blue-50 text-blue-700",
      icon: SlidersHorizontal,
    };
  return {
    label: type,
    className: "bg-slate-100 text-slate-700",
    icon: History,
  };
}

export default function StockHistoryTable({ refreshKey }) {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [suppliers, setSuppliers] = useState([]);
  const [type, setType] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getSuppliers({ page: 1, limit: 100 })
      .then((supplierData) => {
        if (!cancelled) setSuppliers(supplierData.suppliers || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    let cancelled = false;
    async function fetchHistory() {
      setLoading(true);
      setError("");
      try {
        const data = await getStockHistory({
          type: type || undefined,
          supplier_id: supplierId || undefined,
          page,
          limit,
        });
        if (!cancelled) {
          const nextPagination = data.pagination || {
            total: 0,
            page,
            limit,
            totalPages: 0,
          };
          if (page > nextPagination.totalPages && page > 1)
            setPage(Math.max(1, nextPagination.totalPages));
          setTransactions(data.transactions || []);
          setPagination(nextPagination);
        }
      } catch (err) {
        if (!cancelled)
          setError(
            err.response?.data?.message ||
              "Unable to load stock transaction history.",
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchHistory();
    return () => {
      cancelled = true;
    };
  }, [type, supplierId, page, limit, retry, refreshKey]);

  function resetFilters() {
    setType("");
    setSupplierId("");
    setPage(1);
    setLimit(10);
  }
  function updateFilter(setter, value) {
    setter(value);
    setPage(1);
  }
  const inputClass =
    "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <History size={18} className="text-slate-500" />
              <h3 className="text-base font-semibold text-slate-900">
                Stock Transaction History
              </h3>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Track incoming, outgoing, and adjusted inventory movements.
            </p>
          </div>
          <span className="text-sm text-slate-500">
            {numberFormatter.format(pagination.total)} transactions
          </span>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="relative">
            <Search
              size={15}
              className="absolute left-3 top-3 text-slate-400"
            />
            <select
              value={type}
              onChange={(e) => updateFilter(setType, e.target.value)}
              className={`${inputClass} w-full pl-9`}
            >
              <option value="">All transaction types</option>
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
              <option value="ADJUSTMENT">Adjustment</option>
            </select>
          </label>
          <select
            value={supplierId}
            onChange={(e) => updateFilter(setSupplierId, e.target.value)}
            className={`${inputClass} w-full`}
          >
            <option value="">All suppliers</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className={`${inputClass} w-full`}
          >
            <option value={10}>10 records</option>
            <option value={20}>20 records</option>
            <option value={50}>50 records</option>
          </select>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={15} />
            Reset filters
          </button>
        </div>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-slate-50 table-header uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Product</th>
              <th className="px-5 py-3 font-semibold">Transaction</th>
              <th className="px-5 py-3 text-right font-semibold">
                Quantity Change
              </th>
              <th className="px-5 py-3 text-right font-semibold">
                Previous Stock
              </th>
              <th className="px-5 py-3 text-right font-semibold">New Stock</th>
              <th className="px-5 py-3 font-semibold">Performed By</th>
              <th className="px-5 py-3 font-semibold">Date & Time</th>
              <th className="px-5 py-3 text-right font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {Array.from({ length: 8 }).map((__, j) => (
                    <td key={j} className="px-5 py-5">
                      <div className="h-4 w-20 rounded bg-slate-200" />
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <p className="font-medium text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={() => setRetry((v) => v + 1)}
                    className="mt-3 text-sm font-medium text-blue-600"
                  >
                    Try again
                  </button>
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <History size={30} className="mx-auto text-slate-300" />
                  <p className="mt-3 font-medium text-slate-700">
                    No transactions found
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    No records match the selected filters.
                  </p>
                </td>
              </tr>
            ) : (
              transactions.map((transaction) => {
                const style = getTransactionStyle(transaction.transaction_type);
                const Icon = style.icon;
                const change = Number(transaction.quantity_change);
                return (
                  <tr
                    key={transaction.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">
                        {transaction.product_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        SKU: {transaction.sku}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.className}`}
                      >
                        <Icon size={13} />
                        {style.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span
                        className={`font-semibold tabular-nums ${change > 0 ? "text-emerald-600" : change < 0 ? "text-red-600" : "text-slate-600"}`}
                      >
                        {change > 0 ? "+" : ""}
                        {numberFormatter.format(change)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums text-slate-600">
                      {numberFormatter.format(
                        Number(transaction.previous_quantity),
                      )}
                    </td>
                    <td className="px-5 py-4 text-right font-medium tabular-nums text-slate-800">
                      {numberFormatter.format(Number(transaction.new_quantity))}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {transaction.user_name || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDate(transaction.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(transaction)}
                        aria-label={`View transaction ${transaction.id} details`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          {pagination.total === 0
            ? "Showing 0 transactions"
            : `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, pagination.total)} of ${numberFormatter.format(pagination.total)}`}
        </p>
        <div className="flex items-center justify-end gap-2">
          <span className="mr-2 text-sm text-slate-500">
            Page {pagination.totalPages === 0 ? 0 : page} of{" "}
            {pagination.totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1 || loading}
            aria-label="Previous page"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() =>
              setPage((current) => Math.min(pagination.totalPages, current + 1))
            }
            disabled={
              !pagination.totalPages || page >= pagination.totalPages || loading
            }
            aria-label="Next page"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-details-title"
            className="max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl"
          >
            <div className="sticky top-0 flex items-start justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div>
                <h3
                  id="transaction-details-title"
                  className="modal-title text-slate-900"
                >
                  Transaction Details
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Read-only transaction record
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Transaction Information
                </p>
                <Detail label="Transaction ID" value={selected.id} />
                <Detail
                  label="Type"
                  value={getTransactionStyle(selected.transaction_type).label}
                />
                <Detail
                  label="Date and time"
                  value={formatDate(selected.created_at)}
                />
                <Detail
                  label="Performed by"
                  value={selected.user_name || "—"}
                />
              </div>
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Product Information
                </p>
                <Detail label="Product" value={selected.product_name} />
                <Detail label="SKU" value={selected.sku} />
                <Detail label="Product ID" value={selected.product_id} />
              </div>
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Stock Information
                </p>
                <Detail
                  label="Previous stock"
                  value={`${numberFormatter.format(Number(selected.previous_quantity))} units`}
                />
                <Detail
                  label="Quantity changed"
                  value={`${Number(selected.quantity_change) > 0 ? "+" : ""}${numberFormatter.format(Number(selected.quantity_change))} units`}
                />
                <Detail
                  label="New stock"
                  value={`${numberFormatter.format(Number(selected.new_quantity))} units`}
                />
              </div>
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Additional Information
                </p>
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                  {selected.notes || "No notes provided"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Detail({ label, value }) {
  return (
    <div className="mb-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-0.5 break-words text-sm font-medium text-slate-800">
        {value}
      </p>
    </div>
  );
}
