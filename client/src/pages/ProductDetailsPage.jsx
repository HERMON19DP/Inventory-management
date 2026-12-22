import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Package,
  Tag,
  Truck,
  IndianRupee,
  Boxes,
  AlertTriangle,
  CircleX,
  CheckCircle2,
  CalendarDays,
  LoaderCircle,
  Trash2,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import { deactivateProduct, getProductById } from "../services/productService";
import DeactivateProductDialog from "../components/products/DeactivateProductDialog";

const numberFormatter = new Intl.NumberFormat("en-IN");

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function getStockStatus(quantity, minStock) {
  if (quantity === 0) {
    return {
      label: "Out of stock",
      className: "bg-red-50 text-red-700 ring-red-600/20",
      icon: CircleX,
    };
  }

  if (quantity <= minStock) {
    return {
      label: "Low stock",
      className: "bg-amber-50 text-amber-700 ring-amber-600/20",
      icon: AlertTriangle,
    };
  }

  return {
    label: "In stock",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    icon: CheckCircle2,
  };
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1.5 text-sm font-medium text-slate-800">
        {value ?? "—"}
      </p>
    </div>
  );
}

function MetricCard({ label, value, description, icon: Icon, iconClass }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={`rounded-lg p-2 ${iconClass}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [deactivationError, setDeactivationError] = useState("");

  async function handleDeactivate() {
    if (!product || deactivating) return;
    setDeactivating(true);
    setDeactivationError("");
    try {
      await deactivateProduct(product.id);
      navigate("/products", { replace: true });
    } catch (err) {
      setDeactivationError(
        err.response?.data?.message ||
          (err.response
            ? `Unable to deactivate this product (HTTP ${err.response.status}).`
            : "Unable to reach the server. Check your connection and try again."),
      );
    } finally {
      setDeactivating(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchProduct() {
      setLoading(true);
      setError("");

      try {
        const data = await getProductById(id);

        if (!cancelled) {
          setProduct(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load product details.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle size={28} className="animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-2 text-red-700">
          <CircleX size={20} />
          <h2 className="font-semibold">Unable to display product</h2>
        </div>

        <p className="mt-2 text-sm text-red-600">
          {error || "Product not found."}
        </p>

        <Link
          to="/products"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"
        >
          <ArrowLeft size={16} />
          Back to products
        </Link>
      </div>
    );
  }

  const quantity = Number(product.quantity);
  const minStock = Number(product.min_stock);
  const stockStatus = getStockStatus(quantity, minStock);
  const StatusIcon = stockStatus.icon;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page navigation and actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to products
          </Link>

          <h2 className="mt-3 page-title">Product Details</h2>

          <p className="mt-1 text-sm text-slate-500">
            View product information and inventory availability.
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/products/${product.id}/edit`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Pencil size={16} />
              Edit Product
            </Link>
            <button
              type="button"
              onClick={() => {
                setDeactivationError("");
                setShowDeactivateDialog(true);
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 transition hover:bg-red-50"
            >
              <Trash2 size={16} />
              Deactivate Product
            </button>
          </div>
        )}
      </div>

      {/* Product identity */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Package size={24} />
            </div>

            <div>
              <h3 className="text-xl font-semibold text-slate-900">
                {product.name}
              </h3>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                <span>SKU: {product.sku}</span>
                <span className="hidden text-slate-300 sm:inline">•</span>
                <span>{product.category_name}</span>
              </div>
            </div>
          </div>

          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${stockStatus.className}`}
          >
            <StatusIcon size={14} />
            {stockStatus.label}
          </span>
        </div>
      </section>

      {/* Inventory metrics */}
      <section>
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Inventory Overview
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Current stock and pricing information.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Available Quantity"
            value={numberFormatter.format(quantity)}
            description="Current units in inventory"
            icon={Boxes}
            iconClass="bg-blue-50 text-blue-600"
          />

          <MetricCard
            label="Minimum Stock"
            value={numberFormatter.format(minStock)}
            description="Replenishment threshold"
            icon={AlertTriangle}
            iconClass="bg-amber-50 text-amber-600"
          />

          <MetricCard
            label="Purchase Price"
            value={currencyFormatter.format(Number(product.purchase_price))}
            description="Cost per unit"
            icon={IndianRupee}
            iconClass="bg-violet-50 text-violet-600"
          />

          <MetricCard
            label="Selling Price"
            value={currencyFormatter.format(Number(product.selling_price))}
            description="Selling value per unit"
            icon={Tag}
            iconClass="bg-emerald-50 text-emerald-600"
          />
        </div>
      </section>

      {/* Product information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Package size={19} className="text-slate-500" />
          <h3 className="text-base font-semibold text-slate-900">
            Product Information
          </h3>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Product Name" value={product.name} />
          <DetailItem label="SKU" value={product.sku} />
          <DetailItem label="Category" value={product.category_name} />
          <DetailItem label="Supplier" value={product.supplier_name} />
          <DetailItem
            label="Minimum Stock Level"
            value={`${numberFormatter.format(minStock)} units`}
          />
          <DetailItem
            label="Current Stock"
            value={`${numberFormatter.format(quantity)} units`}
          />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-50 p-2 text-slate-500">
                <CalendarDays size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Created on</p>
                <p className="mt-0.5 text-sm font-medium text-slate-700">
                  {formatDate(product.created_at)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-50 p-2 text-slate-500">
                <CalendarDays size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Last updated</p>
                <p className="mt-0.5 text-sm font-medium text-slate-700">
                  {formatDate(product.updated_at)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supplier information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Truck size={19} className="text-slate-500" />
          <h3 className="text-base font-semibold text-slate-900">
            Supplier Information
          </h3>
        </div>

        <div className="mt-5">
          <DetailItem
            label="Associated Supplier"
            value={product.supplier_name}
          />
        </div>
      </section>
      <DeactivateProductDialog
        product={showDeactivateDialog ? product : null}
        loading={deactivating}
        error={deactivationError}
        onClose={() => {
          setShowDeactivateDialog(false);
          setDeactivationError("");
        }}
        onConfirm={handleDeactivate}
      />
    </div>
  );
}
