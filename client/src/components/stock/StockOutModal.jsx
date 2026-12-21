import { useEffect, useState } from "react";
import { ArrowUpFromLine, LoaderCircle, X } from "lucide-react";

import { getProducts } from "../../services/productService";
import { stockOut } from "../../services/stockService";

const numberFormatter = new Intl.NumberFormat("en-IN");

export default function StockOutModal({ onClose, onSuccess }) {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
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
  const parsedQuantity = Number(quantity);
  const quantityIsValid =
    Number.isSafeInteger(parsedQuantity) &&
    parsedQuantity > 0 &&
    parsedQuantity <= currentQuantity;

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedProduct || !quantityIsValid || submitting) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      await stockOut({
        product_id: Number(productId),
        quantity: parsedQuantity,
        notes: notes.trim() || undefined,
      });

      onSuccess();
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          "Unable to record outgoing stock. Please try again.",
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
        aria-labelledby="stock-out-title"
        className="w-full max-w-lg rounded-xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <ArrowUpFromLine size={20} />
            </div>

            <div>
              <h2
                id="stock-out-title"
                className="text-lg font-semibold text-slate-900"
              >
                Stock Out
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Record outgoing inventory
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

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-6">
            <div>
              <label
                htmlFor="stock-out-product"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Select Product <span className="text-red-500">*</span>
              </label>

              <select
                id="stock-out-product"
                value={productId}
                onChange={(event) => {
                  setProductId(event.target.value);
                  setQuantity("");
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
                  Current Available Stock
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {numberFormatter.format(currentQuantity)}{" "}
                  <span className="text-sm font-normal text-slate-500">
                    units
                  </span>
                </p>
              </div>
            )}

            <div>
              <label
                htmlFor="stock-out-quantity"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Quantity to Remove <span className="text-red-500">*</span>
              </label>

              <input
                id="stock-out-quantity"
                type="number"
                min="1"
                max={currentQuantity}
                step="1"
                required
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value);
                  setSubmitError("");
                }}
                placeholder="Enter quantity"
                disabled={!selectedProduct || currentQuantity === 0}
                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

              {selectedProduct && currentQuantity === 0 && (
                <p className="mt-2 text-xs text-red-600">
                  This product is out of stock. Stock Out is unavailable.
                </p>
              )}

              {selectedProduct &&
                quantity !== "" &&
                Number.isSafeInteger(parsedQuantity) &&
                parsedQuantity > 0 &&
                parsedQuantity <= currentQuantity && (
                  <p className="mt-2 text-xs text-slate-500">
                    Remaining stock:{" "}
                    <span className="font-semibold text-slate-700">
                      {numberFormatter.format(currentQuantity - parsedQuantity)}{" "}
                      units
                    </span>
                  </p>
                )}

              {selectedProduct &&
                quantity !== "" &&
                parsedQuantity > currentQuantity && (
                  <p className="mt-2 text-xs text-red-600">
                    Quantity cannot exceed the available stock.
                  </p>
                )}
            </div>

            <div>
              <label
                htmlFor="stock-out-notes"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Notes <span className="text-slate-400">(Optional)</span>
              </label>

              <textarea
                id="stock-out-notes"
                rows={3}
                maxLength={500}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Add a reason, sales reference, or other details..."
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

          <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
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
                !quantityIsValid
              }
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && (
                <LoaderCircle size={16} className="animate-spin" />
              )}
              {submitting ? "Recording..." : "Record Stock Out"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
