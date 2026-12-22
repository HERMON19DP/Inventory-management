import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  Save,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { getSupplierById, updateSupplier } from "../services/supplierService";

function EditSupplierPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let cancelled = false;

    async function fetchSupplier() {
      setIsLoading(true);
      setLoadError("");

      try {
        const data = await getSupplierById(id);
        const supplier = data.supplier || data;

        if (!cancelled) {
          setFormData({
            name: supplier.name || "",
            email: supplier.email || "",
            phone: supplier.phone || "",
            address: supplier.address || "",
          });
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error.response?.data?.message ||
              "Unable to load supplier information.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchSupplier();

    return () => {
      cancelled = true;
    };
  }, [id]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setServerError("");
  }

  function validateForm() {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Supplier name is required.";
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = "Enter a valid email address.";
      }
    }

    if (formData.phone.trim()) {
      const normalizedPhone = formData.phone.replace(/[\s()-]/g, "");

      if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
        newErrors.phone = "Enter a valid phone number.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    if (!validateForm()) {
      return;
    }

    const supplierData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
    };

    try {
      setIsSubmitting(true);

      await updateSupplier(id, supplierData);

      navigate(`/suppliers/${id}`, {
        state: {
          successMessage: "Supplier updated successfully.",
        },
      });
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          "Unable to update supplier. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass = (field) =>
    `w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
      errors[field]
        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
        : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
    }`;

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl animate-pulse space-y-6">
        <div>
          <div className="h-4 w-32 rounded bg-slate-200" />
          <div className="mt-4 h-7 w-48 rounded bg-slate-200" />
          <div className="mt-2 h-4 w-72 rounded bg-slate-200" />
        </div>

        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="h-6 w-48 rounded bg-slate-200" />
          <div className="h-10 rounded bg-slate-100" />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="h-10 rounded bg-slate-100" />
            <div className="h-10 rounded bg-slate-100" />
          </div>
          <div className="h-24 rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <Link
          to="/suppliers"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Suppliers
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-center gap-2 text-red-700">
            <AlertCircle size={20} />
            <p className="font-medium">{loadError}</p>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200 hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* Page heading */}
      <div>
        <Link
          to={`/suppliers/${id}`}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Supplier
        </Link>

        <h1 className="mt-4 page-title">Edit Supplier</h1>

        <p className="mt-1 text-sm text-slate-500">
          Update the supplier's contact and address information.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-6">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Building2 size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Supplier Information
                </h2>
                <p className="text-sm text-slate-500">
                  Update the supplier's basic details.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Supplier name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Supplier Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={150}
                  className={inputClass("name")}
                />

                {errors.name && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              {/* Email and phone */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
                  >
                    <Mail size={15} className="text-slate-400" />
                    Email Address
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="supplier@example.com"
                    className={inputClass("email")}
                  />

                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
                  >
                    <Phone size={15} className="text-slate-400" />
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 9876543210"
                    className={inputClass("phone")}
                  />

                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="address"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
                >
                  <MapPin size={15} className="text-slate-400" />
                  Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter the complete supplier address..."
                  rows={4}
                  className={`${inputClass("address")} resize-y`}
                />
              </div>
            </div>
            {serverError && (
              <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {serverError}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:px-7">
            <Link
              to={`/suppliers/${id}`}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default EditSupplierPage;
