import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  LoaderCircle,
  Package,
  Boxes,
  AlertTriangle,
  CircleX,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
} from "lucide-react";
import { getCategories } from "../services/categoryService";
import { getSuppliers } from "../services/supplierService";
import {
  exportProducts,
  getCurrentStockReport,
  getStockHistoryReport,
} from "../services/reportService";
import ReportSummaryCards from "../components/reports/ReportSummaryCards";
import ReportFilters from "../components/reports/ReportFilters";

const numberFormat = new Intl.NumberFormat("en-IN");
const currencyFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const emptyPage = { total: 0, page: 1, limit: 10, totalPages: 0 };
const statusStyle = {
  IN_STOCK: ["In stock", "bg-emerald-50 text-emerald-700 ring-emerald-600/20"],
  LOW_STOCK: ["Low stock", "bg-amber-50 text-amber-700 ring-amber-600/20"],
  OUT_OF_STOCK: ["Out of stock", "bg-red-50 text-red-700 ring-red-600/20"],
};
const transactionStyle = {
  IN: ["Stock In", "bg-emerald-50 text-emerald-700", ArrowDownToLine],
  OUT: ["Stock Out", "bg-red-50 text-red-700", ArrowUpFromLine],
  ADJUSTMENT: ["Adjustment", "bg-amber-50 text-amber-700", History],
};

function fmtDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}
function ErrorPanel({ message, onRetry }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="text-sm font-medium text-red-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 text-sm font-semibold text-red-700"
      >
        Try again
      </button>
    </div>
  );
}
function Pager({ page, pagination, loading, onPage }) {
  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        {pagination.total === 0
          ? "Showing 0 records"
          : `Showing ${(page - 1) * pagination.limit + 1}–${Math.min(page * pagination.limit, pagination.total)} of ${numberFormat.format(pagination.total)}`}
      </p>
      <div className="flex items-center justify-end gap-2">
        <span className="mr-2 text-sm text-slate-500">
          Page {pagination.totalPages ? page : 0} of {pagination.totalPages}
        </span>
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1 || loading}
          onClick={() => onPage(Math.max(1, page - 1))}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          aria-label="Next page"
          disabled={
            !pagination.totalPages || page >= pagination.totalPages || loading
          }
          onClick={() => onPage(Math.min(pagination.totalPages, page + 1))}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [tab, setTab] = useState("stock");
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [stockData, setStockData] = useState({
    summary: {},
    products: [],
    pagination: emptyPage,
  });
  const [historyData, setHistoryData] = useState({
    summary: {},
    transactions: [],
    pagination: emptyPage,
  });
  const [type, setType] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [stockLoading, setStockLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [stockError, setStockError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getCategories({ page: 1, limit: 100 }),
      getSuppliers({ page: 1, limit: 100 }),
    ])
      .then(([c, s]) => {
        if (!cancelled) {
          setCategories(c.categories || []);
          setSuppliers(s.suppliers || []);
        }
      })
      .catch(() => {})
      .finally(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const productParams = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      categoryId: categoryId || undefined,
      supplierId: supplierId || undefined,
      status: status || undefined,
    }),
    [debouncedSearch, categoryId, supplierId, status],
  );
  useEffect(() => {
    if (tab !== "stock" && tab !== "export") return;
    let cancelled = false;
    async function fetchStockReport() {
      setStockLoading(true);
      setStockError("");
      try {
        const data = await getCurrentStockReport({
          ...productParams,
          page,
          limit: 10,
        });
        if (!cancelled) setStockData(data);
      } catch (error) {
        if (!cancelled)
          setStockError(
            error.response?.data?.message ||
              "Unable to load current stock report.",
          );
      } finally {
        if (!cancelled) setStockLoading(false);
      }
    }
    fetchStockReport();
    return () => {
      cancelled = true;
    };
  }, [tab, productParams, page, retry]);
  useEffect(() => {
    if (tab !== "history") return;
    let cancelled = false;
    async function fetchHistoryReport() {
      setHistoryLoading(true);
      setHistoryError("");
      try {
        const data = await getStockHistoryReport({
          type,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          search: debouncedSearch || undefined,
          page,
          limit: 10,
        });
        if (!cancelled) setHistoryData(data);
      } catch (error) {
        if (!cancelled)
          setHistoryError(
            error.response?.data?.message ||
              "Unable to load stock history report.",
          );
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }
    fetchHistoryReport();
    return () => {
      cancelled = true;
    };
  }, [tab, type, startDate, endDate, debouncedSearch, page, retry]);

  function resetProductFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategoryId("");
    setSupplierId("");
    setStatus("");
    setPage(1);
  }
  function changeProductFilter(setter, value) {
    setter(value);
    setPage(1);
  }
  async function downloadProducts(filtered) {
    if (exporting) return;
    setExporting(true);
    setExportMessage("");
    try {
      const response = await exportProducts(filtered ? productParams : {});
      const blobUrl = URL.createObjectURL(
        new Blob([response.data], { type: "text/csv;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `stockflow-products-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
      setExportMessage("Product CSV downloaded successfully.");
    } catch (error) {
      setExportMessage(
        error.response?.data?.message ||
          "Unable to export products. Please try again.",
      );
    } finally {
      setExporting(false);
    }
  }

  const stockCards = [
    {
      title: "Total Products",
      value: numberFormat.format(stockData.summary.totalProducts || 0),
      description: "Matching active products",
      icon: Package,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Total Stock Units",
      value: numberFormat.format(stockData.summary.totalStockUnits || 0),
      description: "Units across matching products",
      icon: Boxes,
      iconColor: "text-indigo-600",
      iconBackground: "bg-indigo-50",
    },
    {
      title: "Low Stock Products",
      value: numberFormat.format(stockData.summary.lowStockProducts || 0),
      description: "At or below minimum stock",
      icon: AlertTriangle,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
    {
      title: "Out of Stock",
      value: numberFormat.format(stockData.summary.outOfStockProducts || 0),
      description: "Products with zero units",
      icon: CircleX,
      iconColor: "text-red-600",
      iconBackground: "bg-red-50",
    },
  ];
  const historyCards = [
    {
      title: "Stock In Transactions",
      value: numberFormat.format(
        historyData.summary.totalStockInTransactions || 0,
      ),
      description: "Matching incoming movements",
      icon: ArrowDownToLine,
      iconColor: "text-emerald-600",
      iconBackground: "bg-emerald-50",
    },
    {
      title: "Stock Out Transactions",
      value: numberFormat.format(
        historyData.summary.totalStockOutTransactions || 0,
      ),
      description: "Matching outgoing movements",
      icon: ArrowUpFromLine,
      iconColor: "text-red-600",
      iconBackground: "bg-red-50",
    },
    {
      title: "Units Received",
      value: numberFormat.format(historyData.summary.totalUnitsReceived || 0),
      description: "Units added through Stock In",
      icon: Boxes,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Units Dispatched",
      value: numberFormat.format(historyData.summary.totalUnitsDispatched || 0),
      description: "Units removed through Stock Out",
      icon: Package,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
  ];
  const tabs = [
    { id: "stock", label: "Current Stock" },
    { id: "history", label: "Stock History" },
    { id: "export", label: "Product Export" },
  ];

  return (
    <div className="space-y-6">
      <section>
        <h2 className="page-title">Reports</h2>
        <p className="mt-1 text-sm text-slate-500">
          View inventory reports and export product data.
        </p>
      </section>
      <div
        className="flex gap-1 overflow-x-auto border-b border-slate-200"
        role="tablist"
        aria-label="Reports"
      >
        <div className="flex min-w-max gap-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => {
                setTab(item.id);
                setPage(1);
                setExportMessage("");
              }}
              className={`border-b-2 px-4 py-3 text-sm font-medium transition ${tab === item.id ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-800"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "stock" && (
        <div className="space-y-5">
          <ReportSummaryCards cards={stockCards} loading={stockLoading} />
          {stockError ? (
            <ErrorPanel
              message={stockError}
              onRetry={() => setRetry((v) => v + 1)}
            />
          ) : (
            <>
              <ReportFilters
                search={search}
                onSearch={(v) => changeProductFilter(setSearch, v)}
                category={categoryId}
                onCategory={(v) => changeProductFilter(setCategoryId, v)}
                supplier={supplierId}
                onSupplier={(v) => changeProductFilter(setSupplierId, v)}
                status={status}
                onStatus={(v) => changeProductFilter(setStatus, v)}
                categories={categories}
                suppliers={suppliers}
                onReset={resetProductFilters}
              />
              <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1100px] text-left text-sm">
                    <thead className="bg-slate-50 table-header uppercase tracking-wide text-slate-500">
                      <tr>
                        {[
                          "Product Name",
                          "SKU",
                          "Category",
                          "Supplier",
                          "Purchase Price",
                          "Selling Price",
                          "Available Quantity",
                          "Minimum Stock",
                          "Stock Status",
                        ].map((h) => (
                          <th
                            key={h}
                            className={`px-5 py-3 font-semibold ${h === "Stock Status" ? "whitespace-nowrap" : ""}`}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stockLoading ? (
                        <tr>
                          <td
                            colSpan={9}
                            className="px-5 py-12 text-center text-slate-500"
                          >
                            <LoaderCircle className="mx-auto animate-spin" />
                          </td>
                        </tr>
                      ) : stockData.products.length === 0 ? (
                        <tr>
                          <td
                            colSpan={9}
                            className="px-5 py-14 text-center text-slate-500"
                          >
                            No products match these filters.
                          </td>
                        </tr>
                      ) : (
                        stockData.products.map((p) => {
                          const [label, badge] =
                            statusStyle[p.status] || statusStyle.IN_STOCK;
                          return (
                            <tr key={p.id} className="hover:bg-slate-50/70">
                              <td className="px-5 py-4 font-medium text-slate-900">
                                {p.name}
                              </td>
                              <td className="px-5 py-4 text-slate-600">
                                {p.sku}
                              </td>
                              <td className="px-5 py-4 text-slate-600">
                                {p.category_name}
                              </td>
                              <td className="px-5 py-4 text-slate-600">
                                {p.supplier_name}
                              </td>
                              <td className="px-5 py-4 text-slate-600">
                                {currencyFormat.format(
                                  Number(p.purchase_price),
                                )}
                              </td>
                              <td className="px-5 py-4 text-slate-600">
                                {currencyFormat.format(Number(p.selling_price))}
                              </td>
                              <td className="px-5 py-4 font-medium text-slate-800">
                                {numberFormat.format(p.quantity)}
                              </td>
                              <td className="px-5 py-4 text-slate-600">
                                {numberFormat.format(p.min_stock)}
                              </td>
                              <td className="whitespace-nowrap px-5 py-4 align-middle">
                                <span
                                  className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${badge}`}
                                >
                                  {label}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                <Pager
                  page={page}
                  pagination={stockData.pagination}
                  loading={stockLoading}
                  onPage={setPage}
                />
              </section>
            </>
          )}
        </div>
      )}

      {tab === "history" && (
        <div className="space-y-5">
          <ReportSummaryCards cards={historyCards} loading={historyLoading} />
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
            <label className="relative min-w-0 flex-1">
              <History
                size={16}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => changeProductFilter(setSearch, e.target.value)}
                placeholder="Search product name or SKU"
                className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="ALL">All transaction types</option>
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
              <option value="ADJUSTMENT">Adjustment</option>
            </select>
            <input
              aria-label="Start date"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
            />
            <input
              aria-label="End date"
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setDebouncedSearch("");
                setType("ALL");
                setStartDate("");
                setEndDate("");
                setPage(1);
              }}
              className="h-10 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
          {historyError ? (
            <ErrorPanel
              message={historyError}
              onRetry={() => setRetry((v) => v + 1)}
            />
          ) : (
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1250px] text-left text-sm">
                  <thead className="bg-slate-50 table-header uppercase tracking-wide text-slate-500">
                    <tr>
                      {[
                        "Transaction ID",
                        "Date",
                        "Product",
                        "SKU",
                        "Transaction Type",
                        "Quantity",
                        "Previous Stock",
                        "New Stock",
                        "Performed By",
                        "Notes",
                      ].map((h) => (
                        <th key={h} className="px-4 py-3 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyLoading ? (
                      <tr>
                        <td
                          colSpan={10}
                          className="px-5 py-12 text-center text-slate-500"
                        >
                          <LoaderCircle className="mx-auto animate-spin" />
                        </td>
                      </tr>
                    ) : historyData.transactions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={10}
                          className="px-5 py-14 text-center text-slate-500"
                        >
                          No transactions match these filters.
                        </td>
                      </tr>
                    ) : (
                      historyData.transactions.map((t) => {
                        const [label, badge] =
                          transactionStyle[t.transaction_type] ||
                          transactionStyle.ADJUSTMENT;
                        const Icon =
                          transactionStyle[t.transaction_type]?.[2] || History;
                        return (
                          <tr key={t.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-4 text-slate-600">{t.id}</td>
                            <td className="whitespace-nowrap px-4 py-4 text-slate-500">
                              {fmtDate(t.created_at)}
                            </td>
                            <td className="px-4 py-4 font-medium text-slate-900">
                              {t.product_name}
                            </td>
                            <td className="px-4 py-4 text-slate-600">
                              {t.sku}
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${badge}`}
                              >
                                <Icon size={13} />
                                {label}
                              </span>
                            </td>
                            <td className="px-4 py-4 font-semibold tabular-nums">
                              {Number(t.quantity_change) > 0 ? "+" : ""}
                              {numberFormat.format(Number(t.quantity_change))}
                            </td>
                            <td className="px-4 py-4 text-right tabular-nums">
                              {numberFormat.format(t.previous_quantity)}
                            </td>
                            <td className="px-4 py-4 text-right tabular-nums">
                              {numberFormat.format(t.new_quantity)}
                            </td>
                            <td className="px-4 py-4 text-slate-600">
                              {t.user_name || "—"}
                            </td>
                            <td
                              className="max-w-xs truncate px-4 py-4 text-slate-500"
                              title={t.notes || ""}
                            >
                              {t.notes || "—"}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <Pager
                page={page}
                pagination={historyData.pagination}
                loading={historyLoading}
                onPage={setPage}
              />
            </section>
          )}
        </div>
      )}

      {tab === "export" && (
        <div className="space-y-5">
          <ReportSummaryCards
            cards={[
              {
                title: "Products Available",
                value: numberFormat.format(
                  stockData.summary.totalProducts || 0,
                ),
                description: "Active products available to export",
                icon: Package,
                iconColor: "text-blue-600",
                iconBackground: "bg-blue-50",
              },
            ]}
            loading={stockLoading}
          />
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <h3 className="modal-title text-slate-900">Export product data</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Download a CSV file containing product details, pricing, current
              quantities, minimum stock levels, and calculated stock status.
              Choose all active products or apply filters below.
            </p>
            <div className="mt-6">
              <ReportFilters
                search={search}
                onSearch={(v) => changeProductFilter(setSearch, v)}
                category={categoryId}
                onCategory={(v) => changeProductFilter(setCategoryId, v)}
                supplier={supplierId}
                onSupplier={(v) => changeProductFilter(setSupplierId, v)}
                status={status}
                onStatus={(v) => changeProductFilter(setStatus, v)}
                categories={categories}
                suppliers={suppliers}
                onReset={resetProductFilters}
              />
            </div>
            {exportMessage && (
              <p
                role="status"
                className={`mt-4 text-sm ${exportMessage.includes("successfully") ? "text-emerald-700" : "text-red-700"}`}
              >
                {exportMessage}
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={exporting}
                onClick={() => downloadProducts(false)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {exporting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Download size={17} />
                )}
                Export All Products
              </button>
              <button
                type="button"
                disabled={exporting || stockLoading}
                onClick={() => downloadProducts(true)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {exporting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Download size={17} />
                )}
                Export Filtered Products
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
