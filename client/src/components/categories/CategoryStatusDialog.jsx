import { useState } from "react";
import { LoaderCircle, Power } from "lucide-react";
import toast from "react-hot-toast";
import { updateCategoryStatus } from "../../services/categoryService";

export default function CategoryStatusDialog({ category, onClose, onSuccess }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const active = Number(category.is_active) === 1;
  async function submit() {
    setSaving(true);
    setError("");
    try {
      await updateCategoryStatus(category.id, !active);
      const message = `Category ${active ? "deactivated" : "activated"} successfully.`;
      toast.success(message);
      onSuccess(message);
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to update category status.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-status-title"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-full ${active ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}
        >
          <Power size={20} />
        </div>
        <h3
          id="category-status-title"
          className="mt-4 modal-title text-slate-900"
        >
          {active ? "Deactivate" : "Activate"} category?
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {active
            ? "Products will keep their category association, but this category will no longer be available for new product assignments."
            : "This category will become available for product assignments again."}
        </p>
        <p className="mt-2 text-sm font-semibold text-slate-800">
          {category.name}
        </p>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-50 ${active ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"}`}
          >
            {saving && <LoaderCircle size={16} className="animate-spin" />}
            {saving ? "Updating..." : active ? "Deactivate" : "Activate"}
          </button>
        </div>
      </div>
    </div>
  );
}
