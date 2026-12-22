import { useEffect, useState } from "react";
import {
  CalendarDays,
  CircleUserRound,
  LoaderCircle,
  Mail,
  Pencil,
  ShieldCheck,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import api, { updateProfile } from "../services/api";

function formatDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(date);
}

function Info({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-slate-50 p-2 text-slate-500">
        <Icon size={17} />
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-sm font-medium text-slate-800">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.created_at !== undefined && user?.is_active !== undefined) return;
    let cancelled = false;
    async function fetchProfile() {
      setLoading(true);
      try {
        const response = await api.get("/auth/me");
        if (!cancelled) updateUser(response.data.data.user);
      } catch (error) {
        if (!cancelled)
          toast.error(
            error.response?.data?.message ||
              "Unable to load account information.",
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, [user?.created_at, user?.is_active, updateUser]);

  async function save(event) {
    event.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 2 || cleanName.length > 100) {
      toast.error("Name must be between 2 and 100 characters.");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateProfile({ name: cleanName });
      updateUser(updated);
      setName(updated.name || cleanName);
      setEditing(false);
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">My Profile</h2>
          <p className="mt-1 text-sm text-slate-500">
            View and update your account information.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-semibold text-blue-700">
            {initials}
          </div>
          <div className="min-w-0">
            <h3 className="truncate modal-title text-slate-900">
              {user?.name || "User"}
            </h3>
            <p className="mt-0.5 text-sm capitalize text-slate-500">
              {user?.role || "Account"}
            </p>
          </div>
        </div>
        {editing ? (
          <form onSubmit={save} className="mt-6 max-w-xl space-y-5">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                value={name}
                maxLength={100}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <Info label="Email Address" value={user?.email} icon={Mail} />
            <Info label="Role" value={user?.role} icon={ShieldCheck} />
            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={saving || name.trim().length < 2}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving && <LoaderCircle size={16} className="animate-spin" />}
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setName(user?.name || "");
                  setEditing(false);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <X size={15} />
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Info label="Full Name" value={user?.name} icon={CircleUserRound} />
            <Info label="Email Address" value={user?.email} icon={Mail} />
            <Info label="Role" value={user?.role} icon={ShieldCheck} />
            <Info
              label="Account Status"
              value={
                user?.is_active === undefined
                  ? "Not available"
                  : Number(user.is_active) === 1
                    ? "Active"
                    : "Inactive"
              }
              icon={ShieldCheck}
            />
            <Info
              label="Member Since"
              value={loading ? "Loading…" : formatDate(user?.created_at)}
              icon={CalendarDays}
            />
          </div>
        )}
      </section>
    </div>
  );
}
