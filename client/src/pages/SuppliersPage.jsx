import { useEffect, useState } from "react";
import {
  Truck,
  CheckCircle2,
  UserX,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Trash2,
  LoaderCircle,
  MapPin,
  Plus,
  Pencil,
} from "lucide-react";
import { Link } from "react-router-dom";

import StatCard from "../components/dashboard/StatCard";
import { useAuth } from "../context/useAuth";
import {
  getSuppliers,
  getSupplierStats,
  deactivateSupplier,
} from "../services/supplierService";

const numberFormatter = new Intl.NumberFormat("en-IN");

function formatAddress(address) {
  if (!address) return "Address not provided";

  return address.replace(/\s+/g, " ").trim();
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

export default function SuppliersPage() {
  const [stats, setStats] = useState(null);
  const [suppliers, setSuppliers] = useState([]);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("active");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);

  const [statsLoading, setStatsLoading] = useState(true);
  const [suppliersLoading, setSuppliersLoading] = useState(true);

  const [statsError, setStatsError] = useState("");
  const [suppliersError, setSuppliersError] = useState("");

  const [statsRetry, setStatsRetry] = useState(0);
  const [suppliersRetry, setSuppliersRetry] = useState(0);

  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [deactivatingSupplierId, setDeactivatingSupplierId] = useState(null);

  // Debounce supplier search.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch supplier overview statistics.
  useEffect(() => {
    let cancelled = false;

    async function fetchStats() {
      setStatsLoading(true);
      setStatsError("");

      try {
        const data = await getSupplierStats();

        if (!cancelled) {
          setStats(data);
        }
      } catch (error) {
        if (!cancelled) {
          setStatsError(
            error.response?.data?.message ||
              "Unable to load supplier statistics.",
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

  // Fetch suppliers whenever search, status or pagination changes.
  useEffect(() => {
    let cancelled = false;

    async function fetchSupplierList() {
      setSuppliersLoading(true);
      setSuppliersError("");

      try {
        const data = await getSuppliers({
          search: debouncedSearch || undefined,
          status,
          page,
          limit,
        });

        if (!cancelled) {
          setSuppliers(data.suppliers || []);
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
          setSuppliersError(
            error.response?.data?.message ||
              "Unable to load suppliers. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setSuppliersLoading(false);
        }
      }
    }

    fetchSupplierList();

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, status, page, limit, suppliersRetry]);

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setStatus("active");
    setPage(1);
  }

  const hasActiveFilters = search.trim() !== "" || status !== "active";

  const statCards = [
    {
      title: "Total Suppliers",
      value: stats?.total_suppliers,
      description: "All registered suppliers",
      icon: Truck,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Active Suppliers",
      value: stats?.active_suppliers,
      description: "Currently available suppliers",
      icon: CheckCircle2,
      iconColor: "text-emerald-600",
      iconBackground: "bg-emerald-50",
    },
    {
      title: "Inactive Suppliers",
      value: stats?.inactive_suppliers,
      description: "Deactivated suppliers",
      icon: UserX,
      iconColor: "text-slate-600",
      iconBackground: "bg-slate-100",
    },
  ];

  async function handleDeactivateSupplier(supplier) {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${supplier.name}"? This supplier will no longer be available when creating or editing products.`,
    );

    if (!confirmed) return;

    try {
      setDeactivatingSupplierId(supplier.id);

      await deactivateSupplier(supplier.id);

      // Refresh supplier list and overview statistics.
      setSuppliersRetry((count) => count + 1);
      setStatsRetry((count) => count + 1);
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "Unable to deactivate supplier. Please try again.",
      );
    } finally {
      setDeactivatingSupplierId(null);
    }
  }

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section>
        <h2 className="page-title">Supplier Management</h2>

        <p className="mt-1 text-sm text-slate-500">
          Manage your suppliers and monitor their product associations.
        </p>
      </section>

      {/* Supplier overview */}
      <section>
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Supplier Overview
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            A quick overview of your supplier network.
          </p>
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      {/* Supplier catalogue */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                All Suppliers
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Browse and manage your registered suppliers.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <span className="text-sm text-slate-500">
                {numberFormatter.format(pagination.total)} suppliers
              </span>

              <Link
                to="/suppliers/new"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <Plus size={16} strokeWidth={2} />
                Add Supplier
              </Link>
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
                placeholder="Search by supplier name, email or phone..."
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

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <SlidersHorizontal size={16} />
                Filters
              </div>

              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-52"
              >
                <option value="active">Active suppliers</option>
                <option value="inactive">Inactive suppliers</option>
                <option value="all">All suppliers</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-10 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Supplier table */}
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-slate-50 table-header uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Supplier</th>
                <th className="px-5 py-3 font-semibold">Contact Information</th>
                <th className="px-5 py-3 font-semibold">Address</th>
                <th className="px-5 py-3 text-right font-semibold">Products</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                {isAdmin && (
                  <th className="px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {suppliersLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="animate-pulse">
                    {Array.from({ length: isAdmin ? 6 : 5 }).map(
                      (__, cellIndex) => (
                        <td key={cellIndex} className="px-5 py-5">
                          <div className="h-4 w-24 rounded bg-slate-200" />
                        </td>
                      ),
                    )}
                  </tr>
                ))
              ) : suppliersError ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 6 : 5}
                    className="px-5 py-12 text-center"
                  >
                    <p className="font-medium text-red-600">{suppliersError}</p>

                    <button
                      type="button"
                      onClick={() => setSuppliersRetry((count) => count + 1)}
                      className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : suppliers.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 6 : 5}
                    className="px-5 py-14 text-center"
                  >
                    <Truck size={30} className="mx-auto text-slate-300" />

                    <p className="mt-3 font-medium text-slate-700">
                      No suppliers found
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
                        Reset filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                suppliers.map((supplier) => {
                  const supplierStatus = getStatus(supplier.is_active);

                  return (
                    <tr
                      key={supplier.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <Link
                          to={`/suppliers/${supplier.id}`}
                          className="font-medium text-slate-900 transition hover:text-blue-600 hover:underline"
                        >
                          {supplier.name}
                        </Link>

                        <p className="mt-1 text-xs text-slate-500">
                          SUP-{String(supplier.id).padStart(3, "0")}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-slate-700">
                          {supplier.email || "—"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {supplier.phone || "No phone provided"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-[240px] items-start gap-2 text-slate-600">
                          <MapPin
                            size={15}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />

                          <span className="line-clamp-2 text-xs leading-5">
                            {formatAddress(supplier.address)}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <p className="font-medium tabular-nums text-slate-800">
                          {numberFormatter.format(
                            Number(supplier.product_count ?? 0),
                          )}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {numberFormatter.format(
                            Number(supplier.active_product_count ?? 0),
                          )}{" "}
                          active
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${supplierStatus.className}`}
                        >
                          {supplierStatus.label}
                        </span>
                      </td>

                      {isAdmin && (
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {/* Edit supplier */}
                            {isAdmin && (
                              <Link
                                to={`/suppliers/${supplier.id}/edit`}
                                aria-label={`Edit ${supplier.name}`}
                                title="Edit supplier"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                              >
                                <Pencil size={16} />
                              </Link>
                            )}

                            {/* Deactivate supplier */}
                            {isAdmin && Number(supplier.is_active) === 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeactivateSupplier(supplier)
                                }
                                disabled={
                                  deactivatingSupplierId === supplier.id
                                }
                                aria-label={`Deactivate ${supplier.name}`}
                                title="Deactivate supplier"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {deactivatingSupplierId === supplier.id ? (
                                  <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={16} />
                                )}
                              </button>
                            )}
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
                ? "Showing 0 suppliers"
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
                disabled={page <= 1 || suppliersLoading}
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
                  suppliersLoading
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
    </div>
  );
}
