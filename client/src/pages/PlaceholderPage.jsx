import { Construction } from "lucide-react";

export default function PlaceholderPage({ title, description }) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <div className="mb-4 rounded-xl bg-blue-50 p-4 text-blue-600">
          <Construction size={28} />
        </div>

        <h3 className="font-semibold text-slate-800">
          Coming in the next milestone
        </h3>

        <p className="mt-2 max-w-sm text-sm text-slate-500">
          This module will be implemented and connected to the existing
          inventory backend during M3.
        </p>
      </div>
    </div>
  );
}
