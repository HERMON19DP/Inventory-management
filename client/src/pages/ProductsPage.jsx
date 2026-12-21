import { useEffect, useState } from "react";
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  CircleX,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Plus,
  Pencil,
  Trash2,
  LoaderCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

import StatCard from "../components/dashboard/StatCard";
import { getDashboardStats } from "../services/dashboardService";
import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { getSuppliers } from "../services/supplierService";
import { useAuth } from "../context/AuthContext";

const numberFormatter = new Intl.NumberFormat("en-IN");

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function getStockStatus(product) {
  const quantity = Number(product.quantity);
  const minimum = Number(product.min_stock);

  if (quantity === 0) {
    return {
      label: "Out of stock",
      className: "bg-red-50 text-red-700 ring-red-600/20",
    };
  }

  if (quantity <= minimum) {
    return {
      label: "Low stock",
      className: "bg-amber-50 text-amber-700 ring-amber-600/20",
    };
  }

  return {
    label: "In stock",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  };
}

function formatCurrency(value) {
  return currencyFormatter.format(Number(value || 0));
}

export default function ProductsPage() {
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [supplier, setSupplier] = useState("");
  const [status, setStatus] = useState("");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);

  const [statsLoading, setStatsLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [filtersLoading, setFiltersLoading] = useState(true);

  const [statsError, setStatsError] = useState("");
  const [productsError, setProductsError] = useState("");
  const [filtersError, setFiltersError] = useState("");

  const [statsRetry, setStatsRetry] = useState(0);
  const [productsRetry, setProductsRetry] = useState(0);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deactivating, setDeactivating] = useState(false);
  const [deactivationError, setDeactivationError] = useState("");

  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  // Debounce search input to avoid requesting the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Load product summary cards.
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
              "Unable to load product statistics.",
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

  // Load category and supplier options for the filters.
  useEffect(() => {
    let cancelled = false;

    async function fetchFilterOptions() {
      setFiltersLoading(true);
      setFiltersError("");

      try {
        const [categoryData, supplierData] = await Promise.all([
          getCategories({ page: 1, limit: 100 }),
          getSuppliers({ page: 1, limit: 100 }),
        ]);

        if (!cancelled) {
          setCategories(categoryData.categories || []);
          setSuppliers(supplierData.suppliers || []);
        }
      } catch (error) {
        if (!cancelled) {
          setFiltersError(
            error.response?.data?.message ||
              "Unable to load category and supplier filters.",
          );
        }
      } finally {
        if (!cancelled) {
          setFiltersLoading(false);
        }
      }
    }

    fetchFilterOptions();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch products whenever a filter, page, or page size changes.
  useEffect(() => {
    let cancelled = false;

    async function fetchProductList() {
      setProductsLoading(true);
      setProductsError("");

      try {
        const data = await getProducts({
          search: debouncedSearch || undefined,
          category: category || undefined,
          supplier: supplier || undefined,
          status: status || undefined,
          page,
          limit,
        });

        if (!cancelled) {
          setProducts(data.products || []);
          setPagination(
            data.pagination || {
              total: 0,
              page,
              limit,
              totalPages: 0,
            },
          );
        }
      } catch (error) {
        if (!cancelled) {
          setProductsError(
            error.response?.data?.message ||
              "Unable to load products. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setProductsLoading(false);
        }
      }
    }

    fetchProductList();

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, category, supplier, status, page, limit, productsRetry]);

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategory("");
    setSupplier("");
    setStatus("");
    setPage(1);
  }

  const hasActiveFilters =
    search.trim() !== "" || category !== "" || supplier !== "" || status !== "";

  const statCards = [
    {
      title: "Total Products",
      value: stats?.all_products,
      description: "All registered products",
      icon: Package,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Active Products",
      value: stats?.active_products,
      description: "Currently active products",
      icon: CheckCircle2,
      iconColor: "text-emerald-600",
      iconBackground: "bg-emerald-50",
    },
    {
      title: "Low Stock",
      value: stats?.low_stock_products,
      description: "Products requiring replenishment",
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

  async function handleDeactivateProduct() {
    if (!selectedProduct || deactivating) return;

    setDeactivating(true);
    setDeactivationError("");

    try {
      await deactivateProduct(selectedProduct.id);

      setSelectedProduct(null);

      // Refresh product summary cards.
      setStatsRetry((count) => count + 1);

      // Move back one page if the last product on this page was removed.
      if (products.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setProductsRetry((count) => count + 1);
      }
    } catch (error) {
      setDeactivationError(
        error.response?.data?.message ||
          "Unable to deactivate this product. Please try again.",
      );
    } finally {
      setDeactivating(false);
    }
  }

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Product Catalogue
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your products, pricing and inventory availability.
        </p>
      </section>

      {/* Product overview */}
      <section>
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Product Overview
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            A quick overview of your product catalogue.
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
              onClick={() => setStatsRetry((count) => count + 1)}
              className="mt-3 rounded-lg bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm ring-1 ring-red-200 hover:bg-red-100"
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

      {/* Product catalogue */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                All Products
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Browse and filter your active inventory.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">
                {numberFormatter.format(pagination.total)} products
              </span>

              {isAdmin && (
                <Link
                  to="/products/new"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Plus size={16} />
                  Add Product
                </Link>
              )}
            </div>
          </div>

          {/* Search and filters */}
          <div className="mt-5 flex flex-col gap-3">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by product name or SKU..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <SlidersHorizontal size={16} />
                Filters
              </div>

              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value);
                    setPage(1);
                  }}
                  disabled={filtersLoading}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                >
                  <option value="">All categories</option>
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                <select
                  value={supplier}
                  onChange={(event) => {
                    setSupplier(event.target.value);
                    setPage(1);
                  }}
                  disabled={filtersLoading}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                >
                  <option value="">All suppliers</option>
                  {suppliers.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                <select
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">All stock statuses</option>
                  <option value="in-stock">In stock</option>
                  <option value="low-stock">Low stock</option>
                  <option value="out-of-stock">Out of stock</option>
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-10 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                >
                  Clear filters
                </button>
              )}
            </div>

            {filtersError && (
              <p className="text-xs text-amber-700">{filtersError}</p>
            )}
          </div>
        </div>

        {/* Product table */}
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[1150px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Supplier</th>
                <th className="px-5 py-3 text-right font-semibold">Quantity</th>
                <th className="px-5 py-3 text-right font-semibold">
                  Purchase Price
                </th>
                <th className="px-5 py-3 text-right font-semibold">
                  Selling Price
                </th>
                <th className="px-5 py-3 font-semibold">Stock Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {productsLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="animate-pulse">
                    {Array.from({ length: 7 }).map((__, cellIndex) => (
                      <td key={cellIndex} className="px-5 py-5">
                        <div className="h-4 w-20 rounded bg-slate-200" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : productsError ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <p className="font-medium text-red-600">{productsError}</p>
                    <button
                      type="button"
                      onClick={() => setProductsRetry((count) => count + 1)}
                      className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center">
                    <Package size={30} className="mx-auto text-slate-300" />
                    <p className="mt-3 font-medium text-slate-700">
                      No products found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or filter criteria.
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
                      >
                        Clear all filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const stockStatus = getStockStatus(product);

                  return (
                    <tr
                      key={product.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <Link
                          to={`/products/${product.id}`}
                          className="font-medium text-slate-900 transition hover:text-blue-600 hover:underline"
                        >
                          {product.name}
                        </Link>

                        <p className="mt-1 text-xs text-slate-500">
                          SKU: {product.sku}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {product.category_name}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {product.supplier_name}
                      </td>

                      <td className="px-5 py-4 text-right font-medium tabular-nums text-slate-800">
                        {numberFormatter.format(Number(product.quantity))}
                        <span className="ml-1 text-xs font-normal text-slate-400">
                          units
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right tabular-nums text-slate-600">
                        {formatCurrency(product.purchase_price)}
                      </td>

                      <td className="px-5 py-4 text-right tabular-nums text-slate-600">
                        {formatCurrency(product.selling_price)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${stockStatus.className}`}
                        >
                          {stockStatus.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isAdmin && (
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/products/${product.id}/edit`}
                              aria-label={`Edit ${product.name}`}
                              title="Edit product"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Pencil size={16} />
                            </Link>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProduct(product);
                                setDeactivationError("");
                              }}
                              aria-label={`Deactivate ${product.name}`}
                              title="Deactivate product"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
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
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Rows per page</span>
            <select
              value={limit}
              onChange={(event) => {
                setLimit(Number(event.target.value));
                setPage(1);
              }}
              className="h-8 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>

            <span className="ml-2">
              {pagination.total === 0
                ? "Showing 0 products"
                : `Showing ${(page - 1) * limit + 1}–${Math.min(
                    page * limit,
                    pagination.total,
                  )} of ${numberFormatter.format(pagination.total)}`}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-sm text-slate-500">
              Page {pagination.totalPages === 0 ? 0 : page} of{" "}
              {pagination.totalPages}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || productsLoading}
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
                  productsLoading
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

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deactivating) {
              setSelectedProduct(null);
              setDeactivationError("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="deactivate-product-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={20} />
            </div>

            <h3
              id="deactivate-product-title"
              className="mt-4 text-lg font-semibold text-slate-900"
            >
              Deactivate product?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to deactivate{" "}
              <span className="font-semibold text-slate-800">
                {selectedProduct.name}
              </span>
              ? It will no longer appear in your active product catalogue.
              Existing transaction history will be preserved.
            </p>

            {deactivationError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {deactivationError}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deactivating}
                onClick={() => {
                  setSelectedProduct(null);
                  setDeactivationError("");
                }}
                className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deactivating}
                onClick={handleDeactivateProduct}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deactivating && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                {deactivating ? "Deactivating..." : "Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
