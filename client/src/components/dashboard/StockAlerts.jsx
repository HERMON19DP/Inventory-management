import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, PackageX, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import { getLowStockProducts } from "../../services/alertService";

const numberFormatter = new Intl.NumberFormat("en-IN");

function getAlertStyle(alertType) {
  if (alertType === "OUT_OF_STOCK") {
    return {
      label: "Out of Stock",
      className: "bg-red-50 text-red-700",
      icon: PackageX,
    };
  }

  return {
    label: "Low Stock",
    className: "bg-amber-50 text-amber-700",
    icon: AlertTriangle,
  };
}

function StockAlertsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-0"
        >
          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-3 w-20 rounded bg-slate-200" />
          </div>
          <div className="h-6 w-20 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export default function StockAlerts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchAlerts() {
      setLoading(true);
      setError("");

      try {
        const data = await getLowStockProducts(5);

        if (isMounted) {
          setProducts(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load stock alerts. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchAlerts();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Stock Alerts
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Products that need your attention.
          </p>
        </div>

        <Link
          to="/stock/alerts"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition hover:text-blue-700"
        >
          View all
          <ArrowRight size={16} />
        </Link>
      </div>

      {loading ? (
        <StockAlertsSkeleton />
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
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="mb-3 rounded-full bg-emerald-50 p-3 text-emerald-600">
            <AlertTriangle size={22} />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            All products are sufficiently stocked
          </p>
          <p className="mt-1 text-xs text-slate-500">
            There are no products requiring stock attention.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {products.map((product) => {
            const alert = getAlertStyle(product.alert_type);
            const AlertIcon = alert.icon;

            return (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${alert.className}`}
                  >
                    <AlertIcon size={18} />
                  </div>

                  <div className="min-w-0">
                    <Link
                      to={`/products/${product.id}`}
                      className="block truncate text-sm font-semibold text-slate-800 hover:text-blue-600"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">
                      SKU: {product.sku}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-6">
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Available</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {numberFormatter.format(Number(product.quantity))}
                    </p>
                  </div>

                  <div className="hidden text-right sm:block">
                    <p className="text-xs text-slate-500">Minimum</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {numberFormatter.format(Number(product.min_stock))}
                    </p>
                  </div>

                  <span
                    className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold ${alert.className}`}
                  >
                    {alert.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
