import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Eye,
  LoaderCircle,
  Package,
  Pencil,
  Power,
  Search,
  Tags,
} from "lucide-react";
import { getCategoryById } from "../services/categoryService";
import { useAuth } from "../context/useAuth";
import CategoryFormModal from "../components/categories/CategoryFormModal";
import CategoryStatusDialog from "../components/categories/CategoryStatusDialog";

const numberFormat = new Intl.NumberFormat("en-IN");
function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date);
}
function Metric({ label, value, icon: Icon, iconClass }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`rounded-lg p-2 ${iconClass}`}>
          <Icon size={19} />
        </span>
      </div>
      <p className="mt-4 text-2xl font-semibold text-slate-900">
        {numberFormat.format(Number(value || 0))}
      </p>
    </div>
  );
}
function stockStatus(product) {
  const q = Number(product.quantity);
  const min = Number(product.min_stock);
  if (q === 0)
    return ["Out of stock", "bg-red-50 text-red-700 ring-red-600/20"];
  if (q <= min)
    return ["Low stock", "bg-amber-50 text-amber-700 ring-amber-600/20"];
  return ["In stock", "bg-emerald-50 text-emerald-700 ring-emerald-600/20"];
}

export default function CategoryDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [retry, setRetry] = useState(0);
  const [editing, setEditing] = useState(false);
  const [statusDialog, setStatusDialog] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    let cancelled = false;
    async function fetchCategory() {
      setLoading(true);
      setError("");
      try {
        const result = await getCategoryById(id, {
          search: debouncedSearch || undefined,
          page,
          limit,
        });
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled)
          setError(
            err.response?.data?.message || "Unable to load category details.",
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchCategory();
    return () => {
      cancelled = true;
    };
  }, [id, debouncedSearch, page, limit, retry]);

  function refresh(message) {
    setEditing(false);
    setStatusDialog(false);
    setNotice(message);
    setRetry((value) => value + 1);
  }
  if (loading && !data)
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle size={28} className="animate-spin text-blue-600" />
      </div>
    );
  if (error || !data)
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-2 text-red-700">
          <CircleX size={20} />
          <h2 className="font-semibold">Unable to display category</h2>
        </div>
        <p className="mt-2 text-sm text-red-600">
          {error || "Category not found."}
        </p>
        <Link
          to="/categories"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-700"
        >
          <ArrowLeft size={16} />
          Back to categories
        </Link>
        <button
          type="button"
          onClick={() => setRetry((v) => v + 1)}
          className="ml-4 text-sm font-semibold text-red-700"
        >
          Retry
        </button>
      </div>
    );
  const { category, summary, products, pagination } = data;
  const active = Number(category.is_active) === 1;
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Categories
          </Link>
          <h2 className="mt-3 page-title">{category.name}</h2>
          <p className="mt-1 text-sm text-slate-500">
            Category details and associated products.
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Pencil size={16} />
              Edit Category
            </button>
            <button
              type="button"
              onClick={() => setStatusDialog(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Power size={16} />
              {active ? "Deactivate" : "Activate"}
            </button>
          </div>
        )}
      </div>
      {notice && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {notice}
        </div>
      )}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Tags size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl font-semibold text-slate-900">
                  {category.name}
                </h3>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${active ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20" : "bg-slate-100 text-slate-600 ring-slate-500/20"}`}
                >
                  {active ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                {category.description || "No description has been added."}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center gap-3">
            <CalendarDays size={18} className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Created date</p>
              <p className="mt-0.5 text-sm font-medium text-slate-700">
                {formatDate(category.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CalendarDays size={18} className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Last updated</p>
              <p className="mt-0.5 text-sm font-medium text-slate-700">
                {formatDate(category.updated_at)}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Metric
          label="Total Associated Products"
          value={summary.total_products}
          icon={Package}
          iconClass="bg-blue-50 text-blue-600"
        />
        <Metric
          label="Active Products"
          value={summary.active_products}
          icon={Activity}
          iconClass="bg-emerald-50 text-emerald-600"
        />
        <Metric
          label="Inactive Products"
          value={summary.inactive_products}
          icon={CircleX}
          iconClass="bg-slate-100 text-slate-600"
        />
      </section>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-slate-900">
              Associated Products
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Products assigned to this category, including inactive products.
            </p>
          </div>
          <label className="relative w-full sm:max-w-xs">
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
              placeholder="Search products or SKU"
              className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 table-header uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">SKU</th>
                <th className="px-5 py-3 font-semibold">Supplier</th>
                <th className="px-5 py-3 text-right font-semibold">Quantity</th>
                <th className="px-5 py-3 text-right font-semibold">
                  Minimum Stock
                </th>
                <th className="px-5 py-3 font-semibold">Stock Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-5 py-5">
                        <div className="h-4 w-20 rounded bg-slate-200" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-14 text-center text-slate-500"
                  >
                    No associated products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const [label, style] = stockStatus(product);
                  return (
                    <tr key={product.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <Link
                          to={`/products/${product.id}`}
                          className="font-medium text-slate-900 hover:text-blue-600"
                        >
                          {product.name}
                        </Link>
                        {Number(product.is_active) === 0 && (
                          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {product.sku}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {product.supplier_name || "—"}
                      </td>
                      <td className="px-5 py-4 text-right tabular-nums">
                        {numberFormat.format(product.quantity)}
                      </td>
                      <td className="px-5 py-4 text-right tabular-nums">
                        {numberFormat.format(product.min_stock)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style}`}
                        >
                          {label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/products/${product.id}`}
                          title={`View ${product.name}`}
                          aria-label={`View ${product.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={16} />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Rows per page</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="h-8 rounded-md border border-slate-200 px-2"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span>
              {pagination.total
                ? `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, pagination.total)} of ${numberFormat.format(pagination.total)}`
                : "Showing 0 products"}
            </span>
          </div>
          <div className="flex items-center justify-end gap-2">
            <span className="mr-2 text-sm text-slate-500">
              Page {pagination.totalPages ? page : 0} of{" "}
              {pagination.totalPages || 0}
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
      </section>
      {editing && (
        <CategoryFormModal
          key={category.id}
          category={category}
          onClose={() => setEditing(false)}
          onSuccess={refresh}
        />
      )}
      {statusDialog && (
        <CategoryStatusDialog
          category={category}
          onClose={() => setStatusDialog(false)}
          onSuccess={refresh}
        />
      )}
    </div>
  );
}
