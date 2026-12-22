import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Pencil,
  Plus,
  Search,
  Tags,
  Trash2,
} from "lucide-react";
import StatCard from "../components/dashboard/StatCard";
import CategoryFormModal from "../components/categories/CategoryFormModal";
import CategoryStatusDialog from "../components/categories/CategoryStatusDialog";
import { getCategories, getCategoryStats } from "../services/categoryService";
import { useAuth } from "../context/useAuth";

const numberFormat = new Intl.NumberFormat("en-IN");
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

export default function CategoriesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    total_categories: 0,
    active_categories: 0,
    inactive_categories: 0,
  });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("active");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [retry, setRetry] = useState(0);
  const [modalCategory, setModalCategory] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [statusCategory, setStatusCategory] = useState(null);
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
    async function fetchCategories() {
      setLoading(true);
      setError("");
      try {
        const data = await getCategories({
          search: debouncedSearch || undefined,
          status,
          page,
          limit,
        });
        if (!cancelled) {
          setCategories(data.categories || []);
          setPagination(data.pagination || { total: 0, totalPages: 0 });
        }
      } catch (err) {
        if (!cancelled)
          setError(err.response?.data?.message || "Unable to load categories.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, status, page, limit, retry]);
  useEffect(() => {
    let cancelled = false;
    async function fetchStats() {
      setStatsLoading(true);
      setStatsError("");
      try {
        const data = await getCategoryStats();
        if (!cancelled) setStats(data);
      } catch (err) {
        if (!cancelled)
          setStatsError(
            err.response?.data?.message ||
              "Unable to load category statistics.",
          );
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    }
    fetchStats();
    return () => {
      cancelled = true;
    };
  }, [retry]);

  function refresh(message) {
    setShowForm(false);
    setStatusCategory(null);
    setNotice(message);
    setRetry((value) => value + 1);
  }
  const cards = [
    {
      title: "Total Categories",
      value: numberFormat.format(stats.total_categories),
      description: "All categories",
      icon: Tags,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Active Categories",
      value: numberFormat.format(stats.active_categories),
      description: "Available for products",
      icon: Activity,
      iconColor: "text-emerald-600",
      iconBackground: "bg-emerald-50",
    },
    {
      title: "Inactive Categories",
      value: numberFormat.format(stats.inactive_categories),
      description: "Preserved and unavailable",
      icon: CircleX,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
  ];
  const inputClass =
    "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">Categories</h2>
          <p className="mt-1 text-sm text-slate-500">
            Organize and manage your inventory categories.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setModalCategory(null);
              setShowForm(true);
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} />
            Add Category
          </button>
        )}
      </section>
      {statsError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-700">{statsError}</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="mt-2 text-sm font-semibold text-red-700"
          >
            Retry statistics
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {statsLoading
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
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {notice}
          <button
            type="button"
            onClick={() => setNotice("")}
            className="font-medium"
          >
            Dismiss
          </button>
        </div>
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center">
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
              placeholder="Search category name"
              className={`${inputClass} w-full pl-9`}
            />
          </label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="all">All categories</option>
            <option value="active">Active categories</option>
            <option value="inactive">Inactive categories</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setDebouncedSearch("");
              setStatus("all");
              setPage(1);
            }}
            className="h-10 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Clear filters
          </button>
        </div>
        {error ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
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
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Description</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Products
                    </th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Created On</th>
                    {isAdmin && (
                      <th className="px-5 py-3 text-right font-semibold">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        {Array.from({ length: isAdmin ? 6 : 5 }).map(
                          (__, j) => (
                            <td key={j} className="px-5 py-5">
                              <div className="h-4 w-20 rounded bg-slate-200" />
                            </td>
                          ),
                        )}
                      </tr>
                    ))
                  ) : categories.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isAdmin ? 6 : 5}
                        className="px-5 py-14 text-center"
                      >
                        <Tags size={28} className="mx-auto text-slate-300" />
                        <p className="mt-3 font-medium text-slate-700">
                          No categories found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Try changing the search or status filter.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    categories.map((category) => {
                      const active = Number(category.is_active) === 1;
                      return (
                        <tr key={category.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-4">
                            <Link
                              to={`/categories/${category.id}`}
                              className="font-semibold text-slate-900 hover:text-blue-600"
                            >
                              {category.name}
                            </Link>
                          </td>
                          <td className="max-w-sm px-5 py-4 text-slate-500">
                            {category.description || "—"}
                          </td>
                          <td className="px-5 py-4 text-right font-medium tabular-nums text-slate-800">
                            {numberFormat.format(
                              Number(category.active_product_count || 0),
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${active ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20" : "bg-slate-100 text-slate-600 ring-slate-500/20"}`}
                            >
                              {active ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                            {formatDate(category.created_at)}
                          </td>
                          {isAdmin && (
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setModalCategory(category);
                                    setShowForm(true);
                                  }}
                                  aria-label={`Edit ${category.name}`}
                                  title="Edit category"
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                >
                                  <Pencil size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setStatusCategory(category)}
                                  aria-label={`${active ? "Deactivate" : "Activate"} ${category.name}`}
                                  title={`${active ? "Deactivate" : "Activate"} category`}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span>Rows per page</span>
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="h-8 rounded-md border border-slate-200 bg-white px-2"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
                <span className="ml-2">
                  {pagination.total
                    ? `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, pagination.total)} of ${numberFormat.format(pagination.total)}`
                    : "Showing 0 categories"}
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
          </>
        )}
      </section>
      {showForm && (
        <CategoryFormModal
          key={modalCategory?.id || "new-category"}
          category={modalCategory}
          onClose={() => setShowForm(false)}
          onSuccess={refresh}
        />
      )}
      {statusCategory && (
        <CategoryStatusDialog
          category={statusCategory}
          onClose={() => setStatusCategory(null)}
          onSuccess={refresh}
        />
      )}
    </div>
  );
}
