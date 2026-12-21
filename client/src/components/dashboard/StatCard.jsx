export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-blue-600",
  iconBackground = "bg-blue-50",
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="card-title text-slate-500">{title}</p>

          <p className="kpi-value mt-3 text-slate-900 max-sm:text-[28px]">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBackground} ${iconColor}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <p className="card-description mt-3 text-slate-500">{description}</p>
    </div>
  );
}
