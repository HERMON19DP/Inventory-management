import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import LoginPage from "./pages/LoginPage";
import PlaceholderPage from "./pages/PlaceholderPage";

function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="text-3xl font-bold text-slate-900">403</h1>
      <p className="mt-2 text-slate-500">
        You don't have permission to access this page.
      </p>
      <a href="/dashboard" className="mt-5 text-sm font-semibold text-blue-600">
        Return to dashboard
      </a>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path="/dashboard"
            element={
              <PlaceholderPage
                title="Dashboard"
                description="Your inventory at a glance."
              />
            }
          />

          <Route
            path="/products"
            element={
              <PlaceholderPage
                title="Products"
                description="Manage your inventory products."
              />
            }
          />
          <Route
            path="/products/:id"
            element={
              <PlaceholderPage
                title="Product Details"
                description="View detailed product information."
              />
            }
          />

          <Route
            path="/categories"
            element={
              <PlaceholderPage
                title="Categories"
                description="Organize your inventory categories."
              />
            }
          />

          <Route
            path="/suppliers"
            element={
              <PlaceholderPage
                title="Suppliers"
                description="Manage your suppliers."
              />
            }
          />
          <Route
            path="/suppliers/:id"
            element={
              <PlaceholderPage
                title="Supplier Details"
                description="View supplier information."
              />
            }
          />

          <Route
            path="/stock/operations"
            element={
              <PlaceholderPage
                title="Stock Operations"
                description="Manage stock movements and adjustments."
              />
            }
          />
          <Route
            path="/stock/transactions"
            element={
              <PlaceholderPage
                title="Transaction History"
                description="Review inventory movements."
              />
            }
          />
          <Route
            path="/stock/alerts"
            element={
              <PlaceholderPage
                title="Stock Alerts"
                description="Monitor low and out-of-stock products."
              />
            }
          />

          <Route
            path="/reports"
            element={
              <PlaceholderPage
                title="Reports"
                description="Explore inventory reports."
              />
            }
          />

          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route
              path="/users"
              element={
                <PlaceholderPage
                  title="User Management"
                  description="Manage staff accounts."
                />
              }
            />
            <Route
              path="/settings"
              element={
                <PlaceholderPage
                  title="Settings"
                  description="Manage application settings."
                />
              }
            />
          </Route>

          <Route
            path="/profile"
            element={
              <PlaceholderPage
                title="My Profile"
                description="Manage your account."
              />
            }
          />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
