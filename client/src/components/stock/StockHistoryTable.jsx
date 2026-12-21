import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
  History,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
} from "lucide-react";

import { getStockHistory } from "../../services/stockService";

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
  switch (type) {
    case "IN":
      return {
        label: "Stock In",
        className: "bg-emerald-50 text-emerald-700",
        icon: ArrowDownToLine,
      };

    case "OUT":
      return {
        label: "Stock Out",
        className: "bg-amber-50 text-amber-700",
        icon: ArrowUpFromLine,
      };

    case "ADJUSTMENT":
      return {
        label: "Adjustment",
        className: "bg-blue-50 text-blue-700",
        icon: SlidersHorizontal,
      };

    default:
      return {
        label: type,
        className: "bg-slate-100 text-slate-700",
        icon: History,
      };
  }
}

export default function StockHistoryTable({ refreshKey }) {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [type, setType] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchHistory() {
      setLoading(true);
      setError("");

      try {
        const data = await getStockHistory({
          type: type || undefined,
          page,
          limit: 10,
        });

        if (!cancelled) {
          setTransactions(data.transactions || []);
          setPagination(
            data.pagination || {
              total: 0,
              page,
              limit: 10,
              totalPages: 0,
            },
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load stock transaction history.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchHistory();

    return () => {
      cancelled = true;
    };
  }, [type, page, retry, refreshKey]);

  function handleTypeChange(value) {
    setType(value);
    setPage(1);
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Header */}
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

        {/* Transaction type filter */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <Search size={16} />
            Filter transactions
          </div>

          <select
            value={type}
            onChange={(event) => handleTypeChange(event.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-52"
          >
            <option value="">All transactions</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>
            <option value="ADJUSTMENT">Adjustment</option>
          </select>
        </div>
      </div>

      {/* Transaction table */}
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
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
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="animate-pulse">
                  {Array.from({ length: 7 }).map((__, cellIndex) => (
                    <td key={cellIndex} className="px-5 py-5">
                      <div className="h-4 w-20 rounded bg-slate-200" />
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <p className="font-medium text-red-600">{error}</p>

                  <button
                    type="button"
                    onClick={() => setRetry((count) => count + 1)}
                    className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    Try again
                  </button>
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <History size={30} className="mx-auto text-slate-300" />

                  <p className="mt-3 font-medium text-slate-700">
                    No transactions found
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Stock movements will appear here once recorded.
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
                        className={`font-semibold tabular-nums ${
                          change > 0
                            ? "text-emerald-600"
                            : change < 0
                              ? "text-red-600"
                              : "text-slate-600"
                        }`}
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

                    <td className="px-5 py-4 whitespace-nowrap text-slate-500">
                      {formatDate(transaction.created_at)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          {pagination.total === 0
            ? "Showing 0 transactions"
            : `Showing ${(page - 1) * 10 + 1}–${Math.min(
                page * 10,
                pagination.total,
              )} of ${numberFormatter.format(pagination.total)}`}
        </p>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-sm text-slate-500">
            Page {pagination.totalPages === 0 ? 0 : page} of{" "}
            {pagination.totalPages}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
              aria-label="Previous page"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() =>
                setPage((current) =>
                  Math.min(pagination.totalPages, current + 1),
                )
              }
              disabled={
                pagination.totalPages === 0 ||
                page >= pagination.totalPages ||
                loading
              }
              aria-label="Next page"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
