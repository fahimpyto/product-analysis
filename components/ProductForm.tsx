"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, RefreshCw, Trash2, X } from "lucide-react";
import ConfirmDialog from "./ConfirmDialog";
import ProductImage from "./ProductImage";
import { compressImage } from "@/lib/image";
import { money } from "@/lib/format";
import {
  addProduct,
  deleteProduct,
  nextProductUid,
  updateProduct,
  useStore,
} from "@/lib/store";
import { showToast } from "@/lib/toast";
import type { Product } from "@/lib/types";

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-stone-600">
          {label}
        </label>
        {hint ? <span className="text-[11px] text-stone-400">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

const inputClass =
  "h-12 w-full rounded-2xl border border-stone-200 bg-white px-4 text-[15px] text-stone-900 outline-none transition placeholder:text-stone-300 focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const { products, settings } = useStore();
  const editing = Boolean(product);
  const currency = settings.currency;

  const [name, setName] = useState(product?.name ?? "");
  const [uid, setUid] = useState<string | null>(product?.uid ?? null);
  const [buying, setBuying] = useState(
    product ? String(product.buyingPrice) : "",
  );
  const [selling, setSelling] = useState(
    product ? String(product.sellingPrice) : "",
  );
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [imageUrl, setImageUrl] = useState<string | undefined>(product?.imageUrl);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const effectiveUid = uid ?? nextProductUid(products);

  const buyingNumber = Number(buying) || 0;
  const sellingNumber = Number(selling) || 0;
  const stockNumber = Number(stock) || 0;
  const margin = sellingNumber - buyingNumber;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setImageBusy(true);
    setError(null);
    try {
      setImageUrl(await compressImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add that image.");
    } finally {
      setImageBusy(false);
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanUid = (uid ?? nextProductUid(products)).trim().toUpperCase();

    if (!cleanName) {
      setError("Please enter the product name.");
      return;
    }
    if (!cleanUid) {
      setError("Please enter a product UID.");
      return;
    }
    const duplicate = products.find(
      (item) =>
        item.uid.toLowerCase() === cleanUid.toLowerCase() && item.id !== product?.id,
    );
    if (duplicate) {
      setError(`UID ${cleanUid} is already used by “${duplicate.name}”.`);
      return;
    }
    if (!selling || sellingNumber <= 0) {
      setError("Please enter a selling price.");
      return;
    }
    if (!stock || stockNumber < 0) {
      setError("Please enter the current stock (0 or more).");
      return;
    }

    setBusy(true);
    try {
      if (product) {
        updateProduct(product.id, {
          name: cleanName,
          uid: cleanUid,
          buyingPrice: buyingNumber,
          sellingPrice: sellingNumber,
          stock: Math.floor(stockNumber),
          imageUrl,
        });
        showToast("Changes saved");
        router.push(`/products/${product.id}`);
      } else {
        const created = addProduct({
          name: cleanName,
          uid: cleanUid,
          buyingPrice: buyingNumber,
          sellingPrice: sellingNumber,
          stock: Math.floor(stockNumber),
          imageUrl,
        });
        showToast(`${created.name} added`);
        router.push(`/products/${created.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  };

  const remove = () => {
    if (!product) return;
    try {
      deleteProduct(product.id);
      setConfirmDelete(false);
      showToast("Product deleted");
      router.replace("/products");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete product.");
    }
  };

  return (
    <>
      <form onSubmit={submit} className="px-5 pb-6">
        <div className="relative overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-soft">
          <label className="block cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={imageBusy}
              onChange={(event) => {
                void handleFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <div className="relative aspect-[16/11] w-full bg-stone-50">
              {imageUrl ? (
                <ProductImage
                  src={imageUrl}
                  name={name || "Product photo"}
                  className="object-cover"
                  iconSize={44}
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-stone-400">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-500">
                    <ImagePlus size={22} />
                  </span>
                  <span className="text-sm font-medium text-stone-600">
                    Add a product photo
                  </span>
                  <span className="text-xs">Tap to use camera or gallery</span>
                </div>
              )}

              {imageBusy ? (
                <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                  <Loader2 className="animate-spin text-brand-600" size={26} />
                </div>
              ) : null}
            </div>
          </label>

          {imageUrl ? (
            <div className="absolute right-2 top-2 flex gap-2">
              <label className="press cursor-pointer rounded-full bg-stone-900/60 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">
                Change
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={imageBusy}
                  onChange={(event) => {
                    void handleFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
              <button
                type="button"
                aria-label="Remove photo"
                onClick={() => setImageUrl(undefined)}
                className="press grid h-7 w-7 place-items-center rounded-full bg-stone-900/60 text-white backdrop-blur"
              >
                <X size={14} />
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-5 space-y-4">
          <Field id="name" label="Product name">
            <input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Rose Linen Midi Dress"
              className={inputClass}
              autoComplete="off"
              enterKeyHint="next"
            />
          </Field>

          <Field
            id="uid"
            label="Product UID"
            hint={uid === null ? "Automatic" : "Your short code"}
          >
            <div className="relative">
              <input
                id="uid"
                value={effectiveUid}
                onChange={(event) => setUid(event.target.value.toUpperCase())}
                placeholder="D001"
                className={`${inputClass} pr-12 uppercase tracking-wide`}
                autoComplete="off"
                autoCapitalize="characters"
              />
              <button
                type="button"
                aria-label="Generate next UID"
                onClick={() => setUid(null)}
                className="press absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-600"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field id="buying" label="Buying price">
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-stone-400">
                  {currency}
                </span>
                <input
                  id="buying"
                  value={buying}
                  onChange={(event) => setBuying(event.target.value)}
                  inputMode="decimal"
                  placeholder="0"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </Field>

            <Field id="selling" label="Selling price">
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-stone-400">
                  {currency}
                </span>
                <input
                  id="selling"
                  value={selling}
                  onChange={(event) => setSelling(event.target.value)}
                  inputMode="decimal"
                  placeholder="0"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </Field>
          </div>

          <Field
            id="stock"
            label={editing ? "Current stock" : "Opening stock"}
            hint={editing ? "Changes are logged" : "Pieces available"}
          >
            <div className="relative">
              <input
                id="stock"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                inputMode="numeric"
                placeholder="0"
                className={`${inputClass} pr-12`}
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                pcs
              </span>
            </div>
          </Field>
        </div>

        {sellingNumber > 0 ? (
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-50 px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-500">
                Profit per piece
              </p>
              <p className="mt-0.5 text-lg font-semibold text-brand-800">
                {money(margin, currency)}
              </p>
            </div>
            <p className="text-xs text-brand-600">
              {sellingNumber > 0
                ? `${Math.round((margin / sellingNumber) * 100)}% margin`
                : ""}
            </p>
          </div>
        ) : null}

        {error ? (
          <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy || imageBusy}
          className="press mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-base font-semibold text-white shadow-lg shadow-brand-600/25 disabled:opacity-60"
        >
          {busy ? <Loader2 size={18} className="animate-spin" /> : null}
          {busy
            ? "Saving…"
            : editing
              ? "Save changes"
              : "Add product"}
        </button>

        {editing ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="press mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <Trash2 size={16} /> Delete product
          </button>
        ) : null}
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this product?"
        message={`“${product?.name ?? "This product"}” and its counters will be removed. Activity history stays in your reports. This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
