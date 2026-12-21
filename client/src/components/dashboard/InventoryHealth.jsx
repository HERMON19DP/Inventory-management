const numberFormatter = new Intl.NumberFormat("en-IN");

export default function InventoryHealth({ stats }) {
  const totalProducts = Number(stats.total_products) || 0;
  const lowStock = Number(stats.low_stock_products) || 0;
  const outOfStock = Number(stats.out_of_stock_products) || 0;

  // Healthy products are active products that are neither low nor out of stock.
  const healthy = Math.max(0, totalProducts - lowStock - outOfStock);

  const getPercentage = (count) => {
    if (totalProducts === 0) return 0;

    return (count / totalProducts) * 100;
  };

  const healthItems = [
    {
      label: "Healthy",
      count: healthy,
      percentage: getPercentage(healthy),
      color: "bg-emerald-500",
      textColor: "text-emerald-700",
      background: "bg-emerald-50",
    },
    {
      label: "Low Stock",
      count: lowStock,
      percentage: getPercentage(lowStock),
      color: "bg-amber-500",
      textColor: "text-amber-700",
      background: "bg-amber-50",
    },
    {
      label: "Out of Stock",
      count: outOfStock,
      percentage: getPercentage(outOfStock),
      color: "bg-red-500",
      textColor: "text-red-700",
      background: "bg-red-50",
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Inventory Health
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Product distribution by stock availability.
          </p>
        </div>

        <p className="mt-2 text-sm font-medium text-slate-600 sm:mt-0">
          {numberFormatter.format(totalProducts)} Total Products
        </p>
      </div>

      {/* Distribution bar */}
      <div
        className="mt-6 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={healthItems
          .map(
            (item) =>
              `${item.label}: ${item.count} products (${item.percentage.toFixed(1)}%)`,
          )
          .join(", ")}
      >
        {healthItems.map((item) => (
          <div
            key={item.label}
            className={`${item.color} transition-all duration-500`}
            style={{ width: `${item.percentage}%` }}
          />
        ))}
      </div>

      {/* Health breakdown */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {healthItems.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className={`h-3 w-3 shrink-0 rounded-full ${item.color}`} />

              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-700">
                  {item.label}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {numberFormatter.format(item.count)}{" "}
                  {item.count === 1 ? "product" : "products"}
                </p>
              </div>
            </div>

            <span
              className={`rounded-md px-2 py-1 text-xs font-semibold ${item.background} ${item.textColor}`}
            >
              {item.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
