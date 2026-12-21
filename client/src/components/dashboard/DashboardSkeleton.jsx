export default function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="h-8 w-20 rounded bg-slate-200" />
            </div>

            <div className="h-10 w-10 rounded-lg bg-slate-200" />
          </div>

          <div className="mt-5 h-3 w-32 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
