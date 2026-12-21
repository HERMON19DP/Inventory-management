import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, RefreshCw, History } from "lucide-react";
import { Link } from "react-router-dom";

import { getRecentTransactions } from "../../services/transactionService";

const numberFormatter = new Intl.NumberFormat("en-IN");

const transactionStyles = {
  IN: {
    label: "Stock In",
    className: "bg-emerald-50 text-emerald-700",
    icon: ArrowDownLeft,
  },
  OUT: {
    label: "Stock Out",
    className: "bg-red-50 text-red-700",
    icon: ArrowUpRight,
  },
  ADJUSTMENT: {
    label: "Adjustment",
    className: "bg-blue-50 text-blue-700",
    icon: RefreshCw,
  },
};

function formatDate(dateValue) {
  if (!dateValue) return "—";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function RecentTransactionsSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-slate-100 pb-4 last:border-0"
        >
          <div className="h-9 w-9 rounded-lg bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-36 rounded bg-slate-200" />
            <div className="h-3 w-24 rounded bg-slate-200" />
          </div>
          <div className="h-5 w-20 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export default function RecentTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchTransactions() {
      setLoading(true);
      setError("");

      try {
        const data = await getRecentTransactions(10);

        if (isMounted) {
          setTransactions(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load recent transactions. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchTransactions();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recent Transactions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest stock movements across your inventory.
          </p>
        </div>

        <Link
          to="/stock/transactions"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition hover:text-blue-700"
        >
          View all
          <History size={16} />
        </Link>
      </div>

      {loading ? (
        <RecentTransactionsSkeleton />
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-center">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200 transition hover:bg-red-100"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-500">
            <History size={22} />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            No transactions yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Stock movements will appear here once recorded.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-medium uppercase tracking-wide text-slate-500">
                <th className="px-3 py-3">Product</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-3 py-3">Quantity Change</th>
                <th className="px-3 py-3">Performed By</th>
                <th className="px-3 py-3">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {transactions.map((transaction) => {
                const style =
                  transactionStyles[transaction.transaction_type] ||
                  transactionStyles.ADJUSTMENT;

                const Icon = style.icon;
                const quantityChange = Number(transaction.quantity_change);
                const quantityPrefix =
                  quantityChange > 0 ? "+" : quantityChange < 0 ? "−" : "";

                return (
                  <tr
                    key={transaction.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-3 py-4">
                      <Link
                        to={`/products/${transaction.product_id}`}
                        className="text-sm font-semibold text-slate-800 hover:text-blue-600"
                      >
                        {transaction.product_name}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        SKU: {transaction.sku}
                      </p>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold ${style.className}`}
                      >
                        <Icon size={13} />
                        {style.label}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`text-sm font-semibold ${
                          quantityChange > 0
                            ? "text-emerald-700"
                            : quantityChange < 0
                              ? "text-red-700"
                              : "text-slate-700"
                        }`}
                      >
                        {quantityPrefix}
                        {numberFormatter.format(Math.abs(quantityChange))}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-sm text-slate-600">
                      {transaction.user_name || "—"}
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-500">
                      {formatDate(transaction.created_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
