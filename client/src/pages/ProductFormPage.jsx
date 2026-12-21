import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle, Save } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  createProduct,
  getProductById,
  updateProduct,
} from "../services/productService";
import { getCategories } from "../services/categoryService";
import { getSuppliers } from "../services/supplierService";

const initialForm = {
  name: "",
  sku: "",
  category_id: "",
  supplier_id: "",
  purchase_price: "",
  selling_price: "",
  quantity: "0",
  min_stock: "5",
};

const MAX_UNSIGNED_INT = 4294967295;
const MAX_PRICE = 99999999.99;

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isEditMode = Boolean(id);
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      setLoading(true);
      setError("");

      try {
        const requests = [
          getCategories({ page: 1, limit: 100 }),
          getSuppliers({ page: 1, limit: 100 }),
        ];

        if (isEditMode) {
          requests.push(getProductById(id));
        }

        const results = await Promise.all(requests);

        if (cancelled) return;

        setCategories(results[0].categories || []);
        setSuppliers(results[1].suppliers || []);

        if (isEditMode) {
          const product = results[2];

          setForm({
            name: product.name ?? "",
            sku: product.sku ?? "",
            category_id: String(product.category_id ?? ""),
            supplier_id: String(product.supplier_id ?? ""),
            purchase_price: String(product.purchase_price ?? ""),
            selling_price: String(product.selling_price ?? ""),
            quantity: String(product.quantity ?? 0),
            min_stock: String(product.min_stock ?? 5),
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load the product form. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFormData();

    return () => {
      cancelled = true;
    };
  }, [id, isEditMode]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setFieldErrors((current) => ({
      ...current,
      [name]: "",
    }));
  }

  function validateForm() {
    const errors = {};

    if (form.name.trim().length < 2 || form.name.trim().length > 150) {
      errors.name = "Name must be between 2 and 150 characters.";
    }

    if (form.sku.trim().length < 2 || form.sku.trim().length > 80) {
      errors.sku = "SKU must be between 2 and 80 characters.";
    }

    if (!form.category_id) {
      errors.category_id = "Select a category.";
    }

    if (!form.supplier_id) {
      errors.supplier_id = "Select a supplier.";
    }

    const purchasePrice = Number(form.purchase_price);
    const sellingPrice = Number(form.selling_price);

    if (
      form.purchase_price === "" ||
      !Number.isFinite(purchasePrice) ||
      purchasePrice < 0 ||
      purchasePrice > MAX_PRICE
    ) {
      errors.purchase_price = "Enter a valid non-negative purchase price.";
    }

    if (
      form.selling_price === "" ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0 ||
      sellingPrice > MAX_PRICE
    ) {
      errors.selling_price = "Enter a valid non-negative selling price.";
    }

    const minStock = Number(form.min_stock);

    if (
      form.min_stock === "" ||
      !Number.isInteger(minStock) ||
      minStock < 0 ||
      minStock > MAX_UNSIGNED_INT
    ) {
      errors.min_stock = "Enter a valid non-negative whole number.";
    }

    if (!isEditMode) {
      const quantity = Number(form.quantity);

      if (
        form.quantity === "" ||
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        quantity > MAX_UNSIGNED_INT
      ) {
        errors.quantity = "Enter a valid non-negative whole number.";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isAdmin || !validateForm()) return;

    setSaving(true);
    setError("");

    const productData = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category_id: Number(form.category_id),
      supplier_id: Number(form.supplier_id),
      purchase_price: Number(form.purchase_price),
      selling_price: Number(form.selling_price),
      min_stock: Number(form.min_stock),
    };

    if (!isEditMode) {
      productData.quantity = Number(form.quantity);
    }

    try {
      if (isEditMode) {
        await updateProduct(id, productData);
      } else {
        await createProduct(productData);
      }

      navigate("/products", {
        replace: true,
        state: {
          message: isEditMode
            ? "Product updated successfully."
            : "Product created successfully.",
        },
      });
    } catch (err) {
      const responseData = err.response?.data;

      if (Array.isArray(responseData?.errors)) {
        const nextErrors = {};

        responseData.errors.forEach((item) => {
          if (item.path) {
            nextErrors[item.path] = item.msg;
          }
        });

        setFieldErrors(nextErrors);
      }

      setError(
        responseData?.message ||
          "Unable to save the product. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (!isAdmin) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-800">Access restricted</h2>
        <p className="mt-1 text-sm text-red-700">
          Only administrators can create or edit products.
        </p>
        <Link
          to="/products"
          className="mt-4 inline-flex text-sm font-semibold text-red-700 hover:underline"
        >
          Return to products
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={28} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to products
        </Link>

        <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
          {isEditMode ? "Edit Product" : "Add New Product"}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {isEditMode
            ? "Update the product details below."
            : "Enter the details to add a product to your inventory."}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="space-y-6 p-5 sm:p-7">
          <section>
            <h3 className="text-base font-semibold text-slate-900">
              Basic Information
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Identify and classify your product.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={150}
                  placeholder="e.g. Wireless Mouse"
                  className="form-input"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="sku"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  SKU <span className="text-red-500">*</span>
                </label>
                <input
                  id="sku"
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  maxLength={80}
                  placeholder="e.g. ELEC-001"
                  className="form-input uppercase"
                />
                {fieldErrors.sku && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.sku}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="category_id"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="category_id"
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="">Select category</option>
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.category_id && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.category_id}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="supplier_id"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Supplier <span className="text-red-500">*</span>
                </label>
                <select
                  id="supplier_id"
                  name="supplier_id"
                  value={form.supplier_id}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="">Select supplier</option>
                  {suppliers.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.supplier_id && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.supplier_id}
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <h3 className="text-base font-semibold text-slate-900">
              Pricing & Stock
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Configure product pricing and inventory thresholds.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="purchase_price"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Purchase Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  id="purchase_price"
                  name="purchase_price"
                  type="number"
                  min="0"
                  max={MAX_PRICE}
                  step="0.01"
                  value={form.purchase_price}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="form-input"
                />
                {fieldErrors.purchase_price && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.purchase_price}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="selling_price"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Selling Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  id="selling_price"
                  name="selling_price"
                  type="number"
                  min="0"
                  max={MAX_PRICE}
                  step="0.01"
                  value={form.selling_price}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="form-input"
                />
                {fieldErrors.selling_price && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.selling_price}
                  </p>
                )}
              </div>

              {!isEditMode ? (
                <div>
                  <label
                    htmlFor="quantity"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Initial Quantity
                  </label>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="0"
                    max={MAX_UNSIGNED_INT}
                    step="1"
                    value={form.quantity}
                    onChange={handleChange}
                    className="form-input"
                  />
                  {fieldErrors.quantity && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.quantity}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    Initial stock will be recorded in stock transaction history.
                  </p>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="quantity"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Current Quantity
                  </label>
                  <input
                    id="quantity"
                    value={form.quantity}
                    readOnly
                    className="form-input cursor-not-allowed bg-slate-50 text-slate-500"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Use Stock Operations to change available quantity.
                  </p>
                </div>
              )}

              <div>
                <label
                  htmlFor="min_stock"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Minimum Stock Level
                </label>
                <input
                  id="min_stock"
                  name="min_stock"
                  type="number"
                  min="0"
                  max={MAX_UNSIGNED_INT}
                  step="1"
                  value={form.min_stock}
                  onChange={handleChange}
                  className="form-input"
                />
                {fieldErrors.min_stock && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.min_stock}
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-500">
                  Low-stock alerts are triggered at or below this quantity.
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Link
            to="/products"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {saving
              ? "Saving..."
              : isEditMode
                ? "Save Changes"
                : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
