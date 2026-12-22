import { useEffect, useRef, useState } from "react";
import { Menu, LogOut } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/useAuth";

const pageNames = {
  "/dashboard": "Dashboard",
  "/products": "Products",
  "/categories": "Categories",
  "/suppliers": "Suppliers",
  "/stock/operations": "Stock Operations",
  "/stock/transactions": "Transaction History",
  "/stock/alerts": "Stock Alerts",
  "/reports": "Reports",
  "/users": "User Management",
  "/settings": "Settings",
  "/profile": "My Profile",
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const logoutInProgress = useRef(false);
  const logoutButtonRef = useRef(null);
  const cancelButtonRef = useRef(null);
  const dialogRef = useRef(null);

  const title =
    pageNames[location.pathname] ||
    (location.pathname.startsWith("/products/")
      ? "Product Details"
      : "Inventory");

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  function closeLogoutDialog() {
    if (!logoutInProgress.current) setLogoutDialogOpen(false);
  }

  useEffect(() => {
    if (!logoutDialogOpen) return undefined;

    const logoutButton = logoutButtonRef.current;
    cancelButtonRef.current?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape" && !logoutInProgress.current) {
        event.preventDefault();
        setLogoutDialogOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (!logoutInProgress.current) logoutButton?.focus();
    };
  }, [logoutDialogOpen]);

  async function confirmLogout() {
    if (logoutInProgress.current) return;
    logoutInProgress.current = true;
    setLogoutPending(true);

    try {
      await logout();
      toast.success("Logged out successfully.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to complete the logout request.",
      );
    } finally {
      logoutInProgress.current = false;
      setLogoutPending(false);
    }
  }

  function handleDialogKeyDown(event) {
    if (event.key === "Tab") {
      const focusable = dialogRef.current?.querySelectorAll(
        "button:not(:disabled)",
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div>
          <p className="breadcrumb text-slate-500">
            Inventory Management / {title}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden h-8 w-px bg-slate-200 sm:block" />

        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-800">{user?.name}</p>
          <p className="text-xs capitalize text-slate-500">{user?.role}</p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <button
          ref={logoutButtonRef}
          onClick={() => setLogoutDialogOpen(true)}
          title="Logout"
          aria-label="Logout"
          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={19} />
        </button>
      </div>

      {logoutDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeLogoutDialog();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            aria-describedby="logout-dialog-message"
            onKeyDown={handleDialogKeyDown}
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <h2 id="logout-dialog-title" className="modal-title text-slate-900">
              Log out?
            </h2>
            <p
              id="logout-dialog-message"
              className="mt-2 text-sm leading-6 text-slate-600"
            >
              Are you sure you want to log out of your Inven account?
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                ref={cancelButtonRef}
                type="button"
                disabled={logoutPending}
                onClick={closeLogoutDialog}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={logoutPending}
                onClick={confirmLogout}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={16} />
                {logoutPending ? "Logging out…" : "Log out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
