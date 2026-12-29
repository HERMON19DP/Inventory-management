import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Boxes, ShieldCheck, UserRound, LockKeyhole } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/useAuth";

const DEMO_ACCOUNTS = {
  admin: {
    email: "admin@yourdomain.com",
    password: "admin123",
  },
  staff: {
    email: "staff01@stockflow.dev",
    password: "StockFlowDev2026!",
  },
};

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();

  const [submittingRole, setSubmittingRole] = useState(null);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleDemoLogin(role) {
    const account = DEMO_ACCOUNTS[role];

    try {
      setSubmittingRole(role);

      await login(account.email, account.password);

      toast.success(
        role === "admin"
          ? "Welcome to the admin workspace!"
          : "Welcome to the staff workspace!",
      );

      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to access the demo account. Please try again.",
      );
    } finally {
      setSubmittingRole(null);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
            <Boxes size={25} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            INVEN
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Inventory Management System
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <h2 className="text-xl font-semibold text-slate-900">
            Welcome to INVEN
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Choose a demo account to explore the workspace.
          </p>

          <div className="mt-7 space-y-4">
            <button
              type="button"
              onClick={() => handleDemoLogin("admin")}
              disabled={submittingRole !== null}
              className="flex w-full items-center gap-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-left transition hover:border-blue-400 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                {submittingRole === "admin" ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <ShieldCheck size={23} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">
                  {submittingRole === "admin"
                    ? "Signing in..."
                    : "Demo as Admin"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Full access to inventory management.
                </p>
              </div>

              <LockKeyhole size={17} className="shrink-0 text-blue-600" />
            </button>

            <button
              type="button"
              onClick={() => handleDemoLogin("staff")}
              disabled={submittingRole !== null}
              className="flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                {submittingRole === "staff" ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                ) : (
                  <UserRound size={23} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">
                  {submittingRole === "staff"
                    ? "Signing in..."
                    : "Demo as Staff"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Explore inventory with staff permissions.
                </p>
              </div>

              <LockKeyhole size={17} className="shrink-0 text-slate-400" />
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Select an account to access the demo workspace.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Secure inventory management workspace
        </p>
      </div>
    </div>
  );
}
