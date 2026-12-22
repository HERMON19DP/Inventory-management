import { useEffect, useState } from "react";
import { LoaderCircle, SlidersHorizontal, X } from "lucide-react";

import { getProducts } from "../../services/productService";
import { adjustStock } from "../../services/stockService";

const numberFormatter = new Intl.NumberFormat("en-IN");

export default function StockAdjustmentModal({ onClose, onSuccess }) {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [productId, setProductId] = useState("");
  const [newQuantity, setNewQuantity] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      try {
        const data = await getProducts({ page: 1, limit: 100 });

        if (!cancelled) {
          setProducts(data.products || []);
        }
      } catch (error) {
        if (!cancelled) {
          setProductsError(
            error.response?.data?.message || "Unable to load products.",
          );
        }
      } finally {
        if (!cancelled) {
          setProductsLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedProduct = products.find(
    (product) => String(product.id) === productId,
  );

  const currentQuantity = Number(selectedProduct?.quantity ?? 0);
  const parsedQuantity = Number(newQuantity);

  const quantityIsValid =
    newQuantity !== "" &&
    Number.isSafeInteger(parsedQuantity) &&
    parsedQuantity >= 0 &&
    parsedQuantity <= 4294967295;

  const quantityChanged =
    selectedProduct && quantityIsValid && parsedQuantity !== currentQuantity;

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !selectedProduct ||
      !quantityIsValid ||
      !quantityChanged ||
      submitting
    ) {
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      await adjustStock({
        product_id: Number(productId),
        new_quantity: parsedQuantity,
        notes: notes.trim() || undefined,
      });

      onSuccess();
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          "Unable to adjust stock. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-adjustment-title"
        className="flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <SlidersHorizontal size={20} />
            </div>

            <div>
              <h2
                id="stock-adjustment-title"
                className="modal-title text-slate-900"
              >
                Stock Adjustment
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Correct inventory quantities
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-6">
            <div>
              <label
                htmlFor="adjustment-product"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Select Product <span className="text-red-500">*</span>
              </label>

              <select
                id="adjustment-product"
                value={productId}
                onChange={(event) => {
                  setProductId(event.target.value);
                  setNewQuantity("");
                  setSubmitError("");
                }}
                disabled={productsLoading || Boolean(productsError)}
                required
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              >
                <option value="">
                  {productsLoading ? "Loading products..." : "Choose a product"}
                </option>

                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.sku})
                  </option>
                ))}
              </select>

              {productsError && (
                <p className="mt-2 text-xs text-red-600">{productsError}</p>
              )}

              {!productsLoading && !productsError && products.length === 0 && (
                <p className="mt-2 text-xs text-amber-600">
                  No active products available.
                </p>
              )}
            </div>

            {selectedProduct && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium text-slate-500">
                  Current Recorded Stock
                </p>
                <p className="mt-1 modal-title text-slate-900">
                  {numberFormatter.format(currentQuantity)}{" "}
                  <span className="text-sm font-normal text-slate-500">
                    units
                  </span>
                </p>
              </div>
            )}

            <div>
              <label
                htmlFor="adjustment-quantity"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                New Stock Quantity <span className="text-red-500">*</span>
              </label>

              <input
                id="adjustment-quantity"
                type="number"
                min="0"
                max="4294967295"
                step="1"
                required
                value={newQuantity}
                onChange={(event) => {
                  setNewQuantity(event.target.value);
                  setSubmitError("");
                }}
                disabled={!selectedProduct}
                placeholder="Enter the correct physical quantity"
                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

              <p className="mt-2 text-xs text-slate-500">
                Enter the actual quantity currently available, not the
                difference from the recorded stock.
              </p>
            </div>

            {selectedProduct && quantityIsValid && (
              <div className="rounded-lg border border-slate-200 px-4 py-3">
                <p className="text-xs font-medium text-slate-500">
                  Adjustment Summary
                </p>

                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Current quantity</span>
                  <span className="font-medium text-slate-800">
                    {numberFormatter.format(currentQuantity)}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">New quantity</span>
                  <span className="font-semibold text-slate-900">
                    {numberFormatter.format(parsedQuantity)}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                  <span className="font-medium text-slate-600">Difference</span>

                  <span
                    className={`font-semibold ${
                      parsedQuantity > currentQuantity
                        ? "text-emerald-600"
                        : parsedQuantity < currentQuantity
                          ? "text-red-600"
                          : "text-slate-500"
                    }`}
                  >
                    {parsedQuantity > currentQuantity ? "+" : ""}
                    {numberFormatter.format(
                      parsedQuantity - currentQuantity,
                    )}{" "}
                    units
                  </span>
                </div>
              </div>
            )}

            {selectedProduct && quantityIsValid && !quantityChanged && (
              <p className="text-xs text-amber-600">
                The new quantity is the same as the current quantity. No
                adjustment is required.
              </p>
            )}

            {newQuantity !== "" && !quantityIsValid && (
              <p className="text-xs text-red-600">
                Enter a valid whole number between 0 and 4,294,967,295.
              </p>
            )}

            <div>
              <label
                htmlFor="adjustment-notes"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Reason for Adjustment <span className="text-red-500">*</span>
              </label>

              <textarea
                id="adjustment-notes"
                rows={3}
                maxLength={500}
                required
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Explain why the recorded stock is being corrected..."
                className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {notes.length}/500
              </p>
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                {submitError}
              </div>
            )}
          </div>

          <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                productsLoading ||
                Boolean(productsError) ||
                !selectedProduct ||
                !quantityIsValid ||
                !quantityChanged ||
                !notes.trim()
              }
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && (
                <LoaderCircle size={16} className="animate-spin" />
              )}
              {submitting ? "Adjusting..." : "Confirm Adjustment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
