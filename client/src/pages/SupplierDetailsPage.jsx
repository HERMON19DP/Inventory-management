import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock3,
  Edit3,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  Activity,
  AlertCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import { getSupplierById } from "../services/supplierService";
import { getSupplierProducts } from "../services/productService";
import { useAuth } from "../context/AuthContext";
import { getStockHistory } from "../services/stockService";

const numberFormatter = new Intl.NumberFormat("en-IN");

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(value) {
  return currencyFormatter.format(Number(value) || 0);
}

function getStatus(isActive) {
  return Number(isActive) === 1
    ? {
        label: "Active",
        className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
      }
    : {
        label: "Inactive",
        className: "bg-slate-100 text-slate-600 ring-slate-500/20",
      };
}

function SupplierDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [supplier, setSupplier] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("Overview");

  const [products, setProducts] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [productActivity, setProductActivity] = useState("all");
  const [productPage, setProductPage] = useState(1);
  const [productPagination, setProductPagination] = useState(null);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState("");

  const [transactions, setTransactions] = useState([]);
  const [activityType, setActivityType] = useState("all");
  const [activityPage, setActivityPage] = useState(1);
  const [activityPagination, setActivityPagination] = useState(null);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const [activityRetry, setActivityRetry] = useState(0);

  // Fetch supplier details.
  useEffect(() => {
    let cancelled = false;

    async function fetchSupplier() {
      setIsLoading(true);
      setError("");

      try {
        const data = await getSupplierById(id);
        const supplierData = data.supplier || data;

        if (!cancelled) {
          setSupplier(supplierData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load supplier information.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchSupplier();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Fetch associated products when the Products tab is active.
  useEffect(() => {
    if (activeTab !== "Products") return;

    let cancelled = false;

    async function fetchProducts() {
      setProductsLoading(true);
      setProductsError("");

      try {
        const data = await getSupplierProducts(id, {
          search: productSearch.trim(),
          activity: productActivity,
          page: productPage,
          limit: 10,
        });

        if (!cancelled) {
          setProducts(data.products || []);
          setProductPagination(data.pagination || null);
        }
      } catch (err) {
        if (!cancelled) {
          setProductsError(
            err.response?.data?.message || "Failed to load supplier products.",
          );
        }
      } finally {
        if (!cancelled) {
          setProductsLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [activeTab, id, productSearch, productActivity, productPage]);

  // Fetch supplier-specific stock activity.
  useEffect(() => {
    if (activeTab !== "Activity") return;

    let cancelled = false;

    async function fetchActivity() {
      setActivityLoading(true);
      setActivityError("");

      try {
        const data = await getStockHistory({
          supplier_id: id,
          ...(activityType !== "all" && { type: activityType }),
          page: activityPage,
          limit: 10,
        });

        if (!cancelled) {
          setTransactions(data.transactions || []);
          setActivityPagination(data.pagination || null);
        }
      } catch (err) {
        if (!cancelled) {
          setActivityError(
            err.response?.data?.message || "Failed to load supplier activity.",
          );
        }
      } finally {
        if (!cancelled) {
          setActivityLoading(false);
        }
      }
    }

    fetchActivity();

    return () => {
      cancelled = true;
    };
  }, [activeTab, id, activityType, activityPage, activityRetry]);

  if (isLoading) {
    return (
      <div className="max-w-5xl animate-pulse space-y-6">
        <div className="h-4 w-32 rounded bg-slate-200" />

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-slate-200" />
            <div className="space-y-2">
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-3 w-24 rounded bg-slate-200" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-28 rounded-xl bg-slate-200" />
          <div className="h-28 rounded-xl bg-slate-200" />
        </div>

        <div className="h-64 rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (error || !supplier) {
    return (
      <div className="max-w-5xl space-y-5">
        <Link
          to="/suppliers"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Suppliers
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-center gap-2 text-red-700">
            <AlertCircle size={20} />
            <p className="font-medium">{error || "Supplier not found."}</p>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200 transition hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const supplierStatus = getStatus(supplier.is_active);

  const totalProducts = Number(supplier.product_count ?? 0);
  const activeProducts = Number(supplier.active_product_count ?? 0);

  const supplierCode = `SUP-${String(supplier.id).padStart(3, "0")}`;

  const totalPages = Math.max(1, Number(productPagination?.totalPages ?? 1));

  const currentPage = Number(productPagination?.page ?? productPage);

  const activityTotalPages = Math.max(
    1,
    Number(activityPagination?.totalPages ?? 1),
  );

  const activityCurrentPage = Number(activityPagination?.page ?? activityPage);

  const totalActivityRecords = Number(
    activityPagination?.total ?? transactions.length,
  );

  const totalProductRecords = Number(
    productPagination?.total ?? products.length,
  );

  const tabs = [
    { label: "Overview", icon: Building2 },
    { label: "Products", icon: Package },
    { label: "Activity", icon: Activity },
  ];

  return (
    <div className="max-w-6xl space-y-6">
      {/* Back navigation */}
      <Link
        to="/suppliers"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Back to Suppliers
      </Link>

      {/* Supplier profile header */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={27} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                  {supplier.name}
                </h1>

                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${supplierStatus.className}`}
                >
                  {supplierStatus.label}
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {supplierCode} · Supplier
              </p>
            </div>
          </div>

          {isAdmin && (
            <Link
              to={`/suppliers/${id}/edit`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Edit3 size={16} />
              Edit Supplier
            </Link>
          )}
        </div>
      </section>

      {/* Supplier tabs */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex overflow-x-auto border-b border-slate-200 px-4 sm:px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.label;

            return (
              <button
                key={tab.label}
                type="button"
                disabled={tab.disabled}
                onClick={() => {
                  if (!tab.disabled) {
                    setActiveTab(tab.label);
                  }
                }}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm font-medium transition ${
                  isActive
                    ? "border-blue-600 text-blue-600"
                    : tab.disabled
                      ? "cursor-not-allowed border-transparent text-slate-400"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon size={16} />
                {tab.label}

                {tab.disabled && (
                  <span className="text-[10px] font-normal text-slate-400">
                    Soon
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* OVERVIEW TAB */}
          {activeTab === "Overview" && (
            <>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Supplier Overview
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Key information and product associations for this supplier.
                </p>
              </div>

              {/* Product statistics */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      Total Products
                    </p>

                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Package size={19} />
                    </div>
                  </div>

                  <p className="mt-3 text-2xl font-semibold tabular-nums text-slate-900">
                    {numberFormatter.format(totalProducts)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Products associated with this supplier
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      Active Products
                    </p>

                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <Truck size={19} />
                    </div>
                  </div>

                  <p className="mt-3 text-2xl font-semibold tabular-nums text-slate-900">
                    {numberFormatter.format(activeProducts)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Currently active products
                  </p>
                </div>
              </div>

              {/* Contact information */}
              <div className="rounded-xl border border-slate-200">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h3 className="font-semibold text-slate-900">
                    Contact Information
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Supplier contact details and registered address.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                      <Mail size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        Email Address
                      </p>

                      <p className="mt-1 break-all text-sm font-medium text-slate-800">
                        {supplier.email || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                      <Phone size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        Phone Number
                      </p>

                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {supplier.phone || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 md:col-span-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                      <MapPin size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        Address
                      </p>

                      <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-800">
                        {supplier.address || "Address not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional information */}
              <div className="rounded-xl border border-slate-200">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h3 className="font-semibold text-slate-900">
                    Additional Information
                  </h3>
                </div>

                <div className="divide-y divide-slate-100 px-5">
                  <div className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Building2 size={16} />
                      Supplier ID
                    </div>

                    <span className="text-sm font-medium text-slate-800">
                      {supplierCode}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <CalendarDays size={16} />
                      Created On
                    </div>

                    <span className="text-sm font-medium text-slate-800">
                      {formatDate(supplier.created_at)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Clock3 size={16} />
                      Last Updated
                    </div>

                    <span className="text-sm font-medium text-slate-800">
                      {formatDate(supplier.updated_at)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "Products" && (
            <>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Associated Products
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Products supplied by {supplier.name}.
                  </p>
                </div>

                <span className="text-sm font-medium text-slate-500">
                  {numberFormatter.format(totalProductRecords)} products
                </span>
              </div>

              {/* Search and activity filter */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={productSearch}
                    onChange={(event) => {
                      setProductSearch(event.target.value);
                      setProductPage(1);
                    }}
                    placeholder="Search products by name or SKU..."
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <select
                  value={productActivity}
                  onChange={(event) => {
                    setProductActivity(event.target.value);
                    setProductPage(1);
                  }}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="all">All Products</option>
                  <option value="active">Active Products</option>
                  <option value="inactive">Inactive Products</option>
                </select>
              </div>

              {/* Product table */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                {productsLoading ? (
                  <div className="flex min-h-64 items-center justify-center">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <LoaderCircle className="animate-spin" size={18} />
                      Loading products...
                    </div>
                  </div>
                ) : productsError ? (
                  <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
                    <AlertCircle size={24} className="text-red-500" />

                    <p className="text-sm text-red-600">{productsError}</p>

                    <button
                      type="button"
                      onClick={() => setProductPage((page) => page)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Retry
                    </button>
                  </div>
                ) : products.length === 0 ? (
                  <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Package size={23} />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-slate-800">
                      No products found
                    </h3>

                    <p className="mt-1 max-w-sm text-sm text-slate-500">
                      {productSearch
                        ? "Try adjusting your search to find the products you're looking for."
                        : "There are no products associated with this supplier yet."}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left">
                      <thead className="bg-slate-50">
                        <tr className="border-b border-slate-200">
                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Product
                          </th>

                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            SKU
                          </th>

                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Category
                          </th>

                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Selling Price
                          </th>

                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Quantity
                          </th>

                          <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Status
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {products.map((product) => {
                          const status = getStatus(product.is_active);

                          const productName = (
                            <span className="font-medium text-slate-900">
                              {product.name}
                            </span>
                          );

                          return (
                            <tr
                              key={product.id}
                              className="transition hover:bg-slate-50/70"
                            >
                              <td className="px-5 py-4">
                                {Number(product.is_active) === 1 ? (
                                  <Link
                                    to={`/products/${product.id}`}
                                    className="transition hover:text-blue-600"
                                  >
                                    {productName}
                                  </Link>
                                ) : (
                                  productName
                                )}
                              </td>

                              <td className="px-5 py-4 text-sm text-slate-600">
                                {product.sku || "—"}
                              </td>

                              <td className="px-5 py-4 text-sm text-slate-600">
                                {product.category_name || "Uncategorized"}
                              </td>

                              <td className="px-5 py-4 text-sm font-medium tabular-nums text-slate-800">
                                {formatCurrency(product.selling_price)}
                              </td>

                              <td className="px-5 py-4 text-sm tabular-nums text-slate-700">
                                {numberFormatter.format(
                                  Number(product.quantity) || 0,
                                )}
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${status.className}`}
                                >
                                  {status.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Pagination */}
              {!productsLoading && !productsError && products.length > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">
                    Page{" "}
                    <span className="font-medium text-slate-700">
                      {currentPage}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-slate-700">
                      {totalPages}
                    </span>
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() =>
                        setProductPage((page) => Math.max(1, page - 1))
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={16} />
                      Previous
                    </button>

                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() =>
                        setProductPage((page) => Math.min(totalPages, page + 1))
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ACTIVITY TAB */}
          {activeTab === "Activity" && (
            <>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Stock Movement History
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Stock transactions recorded for products supplied by{" "}
                    {supplier.name}.
                  </p>
                </div>

                <span className="text-sm font-medium text-slate-500">
                  {numberFormatter.format(totalActivityRecords)} transactions
                </span>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <select
                  value={activityType}
                  onChange={(event) => {
                    setActivityType(event.target.value);
                    setActivityPage(1);
                  }}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="all">All Transactions</option>
                  <option value="IN">Stock In</option>
                  <option value="OUT">Stock Out</option>
                  <option value="ADJUSTMENT">Adjustments</option>
                </select>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200">
                {activityLoading ? (
                  <div className="flex min-h-64 items-center justify-center">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <LoaderCircle className="animate-spin" size={18} />
                      Loading stock activity...
                    </div>
                  </div>
                ) : activityError ? (
                  <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
                    <AlertCircle size={24} className="text-red-500" />
                    <p className="text-sm text-red-600">{activityError}</p>

                    <button
                      type="button"
                      onClick={() => setActivityRetry((count) => count + 1)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Retry
                    </button>
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Activity size={23} />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-slate-800">
                      No stock activity found
                    </h3>

                    <p className="mt-1 max-w-sm text-sm text-slate-500">
                      No stock transactions have been recorded for this supplier
                      yet.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left">
                      <thead className="bg-slate-50">
                        <tr className="border-b border-slate-200">
                          {[
                            "Date & Time",
                            "Product",
                            "Transaction",
                            "Quantity Change",
                            "Stock Level",
                            "Recorded By",
                            "Notes",
                          ].map((heading) => (
                            <th
                              key={heading}
                              className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {transactions.map((transaction) => {
                          const change = Number(transaction.quantity_change);
                          const transactionStyles = {
                            IN: "bg-emerald-50 text-emerald-700",
                            OUT: "bg-red-50 text-red-700",
                            ADJUSTMENT: "bg-amber-50 text-amber-700",
                          };

                          const transactionLabels = {
                            IN: "Stock In",
                            OUT: "Stock Out",
                            ADJUSTMENT: "Adjustment",
                          };

                          return (
                            <tr
                              key={transaction.id}
                              className="transition hover:bg-slate-50/70"
                            >
                              <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                                {transaction.created_at
                                  ? new Date(
                                      transaction.created_at,
                                    ).toLocaleString("en-IN", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : "—"}
                              </td>

                              <td className="px-5 py-4">
                                <p className="text-sm font-medium text-slate-900">
                                  {transaction.product_name ||
                                    "Unknown product"}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {transaction.sku || "No SKU"}
                                </p>
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
                                    transactionStyles[
                                      transaction.transaction_type
                                    ] || "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {transactionLabels[
                                    transaction.transaction_type
                                  ] || transaction.transaction_type}
                                </span>
                              </td>

                              <td
                                className={`whitespace-nowrap px-5 py-4 text-sm font-semibold tabular-nums ${
                                  change > 0
                                    ? "text-emerald-600"
                                    : change < 0
                                      ? "text-red-600"
                                      : "text-slate-600"
                                }`}
                              >
                                {change > 0 ? "+" : ""}
                                {numberFormatter.format(change)}
                              </td>

                              <td className="whitespace-nowrap px-5 py-4 text-sm tabular-nums text-slate-700">
                                {numberFormatter.format(
                                  Number(transaction.previous_quantity) || 0,
                                )}
                                <span className="mx-2 text-slate-400">→</span>
                                <span className="font-semibold text-slate-900">
                                  {numberFormatter.format(
                                    Number(transaction.new_quantity) || 0,
                                  )}
                                </span>
                              </td>

                              <td className="px-5 py-4 text-sm text-slate-700">
                                {transaction.user_name || "Unknown user"}
                              </td>

                              <td className="max-w-xs px-5 py-4 text-sm text-slate-500">
                                <p
                                  className="truncate"
                                  title={transaction.notes || ""}
                                >
                                  {transaction.notes || "—"}
                                </p>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {!activityLoading &&
                !activityError &&
                transactions.length > 0 && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500">
                      Page{" "}
                      <span className="font-medium text-slate-700">
                        {activityCurrentPage}
                      </span>{" "}
                      of{" "}
                      <span className="font-medium text-slate-700">
                        {activityTotalPages}
                      </span>
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={activityCurrentPage <= 1}
                        onClick={() =>
                          setActivityPage((page) => Math.max(1, page - 1))
                        }
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft size={16} />
                        Previous
                      </button>

                      <button
                        type="button"
                        disabled={activityCurrentPage >= activityTotalPages}
                        onClick={() =>
                          setActivityPage((page) =>
                            Math.min(activityTotalPages, page + 1),
                          )
                        }
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Next
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default SupplierDetailsPage;
