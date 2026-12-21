import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  Save,
  LoaderCircle,
} from "lucide-react";
import { createSupplier } from "../services/supplierService";

function AddSupplierPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      ...(formData.email.trim() && {
        email: formData.email.trim(),
      }),
      ...(formData.phone.trim() && {
        phone: formData.phone.trim(),
      }),
      ...(formData.address.trim() && {
        address: formData.address.trim(),
      }),
    };

    try {
      setIsSubmitting(true);

      await createSupplier(supplierData);

      navigate("/suppliers", {
        state: {
          successMessage: "Supplier created successfully.",
        },
      });
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          "Unable to create supplier. Please try again.",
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

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <Link
          to="/suppliers"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Suppliers
        </Link>

        <h1 className="text-2xl font-semibold text-slate-900">Add Supplier</h1>

        <p className="mt-1 text-sm text-slate-500">
          Add a new supplier to your inventory network.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
        {/* Supplier information */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Building2 size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Supplier Information
              </h2>
              <p className="text-sm text-slate-500">
                Enter the supplier's basic details.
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
                placeholder="e.g. FurniWorld"
                maxLength={150}
                className={inputClass("name")}
              />

              {errors.name && (
                <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
              )}
            </div>

            {/* Email and phone */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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
                  <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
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
                  <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>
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
        </div>

        {/* Server error */}
        {serverError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to="/suppliers"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save size={16} />
                Create Supplier
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddSupplierPage;
