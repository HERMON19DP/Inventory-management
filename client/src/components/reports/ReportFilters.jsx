import { Search, RotateCcw } from "lucide-react";

export default function ReportFilters({
  search,
  onSearch,
  category,
  onCategory,
  supplier,
  onSupplier,
  status,
  onStatus,
  categories,
  suppliers,
  onReset,
}) {
  const inputClass =
    "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
      <label className="relative min-w-0 flex-1">
        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search name or SKU"
          className={`${inputClass} w-full pl-9`}
        />
      </label>
      <select
        value={category}
        onChange={(e) => onCategory(e.target.value)}
        className={inputClass}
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
        onChange={(e) => onSupplier(e.target.value)}
        className={inputClass}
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
        onChange={(e) => onStatus(e.target.value)}
        className={inputClass}
      >
        <option value="">All stock statuses</option>
        <option value="IN_STOCK">In stock</option>
        <option value="LOW_STOCK">Low stock</option>
        <option value="OUT_OF_STOCK">Out of stock</option>
      </select>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
      >
        <RotateCcw size={15} />
        Reset
      </button>
    </div>
  );
}
