import Link from "next/link";
import { ChevronRight, Eye, Package, ShoppingBag, Check } from "lucide-react";
import ProductImage from "./ProductImage";
import { money } from "@/lib/format";
import { quickAdd } from "@/lib/actions";
import type { Product } from "@/lib/types";

export default function ProductCard({
  product,
  currency,
}: {
  product: Product;
  currency: string;
}) {
  const outOfStock = product.stock === 0;
  const low = product.stock > 0 && product.stock <= 5;

  return (
    <article className="animate-rise overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-soft">
      <Link
        href={`/products/${product.id}`}
        className="flex gap-3 p-3 active:bg-stone-50"
      >
        <div className="h-[92px] w-[76px] shrink-0 overflow-hidden rounded-2xl bg-stone-100">
          <ProductImage src={product.imageUrl} name={product.name} iconSize={26} />
        </div>

        <div className="min-w-0 flex-1 py-0.5">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                {product.uid}
              </p>
              <h3 className="mt-0.5 line-clamp-1 text-[15px] font-semibold leading-tight">
                {product.name}
              </h3>
            </div>
            <ChevronRight size={16} className="mt-2 shrink-0 text-stone-300" />
          </div>

          <p className="mt-1 text-sm font-semibold text-brand-700">
            {money(product.sellingPrice, currency)}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                outOfStock
                  ? "bg-red-50 text-red-600"
                  : low
                    ? "bg-amber-50 text-amber-700"
                    : "bg-stone-100 text-stone-600"
              }`}
            >
              <Package size={11} />
              {outOfStock ? "Out of stock" : `${product.stock} in stock`}
            </span>
            <span className="text-[11px] text-stone-600">
              {product.impressions} views
            </span>
            <span className="text-[11px] text-stone-600">
              {product.orders} orders
            </span>
            <span className="text-[11px] text-stone-600">
              {product.sold} sold
            </span>
          </div>
        </div>
      </Link>

      <div className="grid grid-cols-3 divide-x divide-stone-100 border-t border-stone-100">
        <button
          type="button"
          onClick={() => quickAdd(product, "impressions")}
          className="press flex h-11 items-center justify-center gap-1.5 text-[11px] font-semibold text-stone-500 active:bg-stone-50"
        >
          <Eye size={14} className="text-sky-600" /> View +1
        </button>
        <button
          type="button"
          onClick={() => quickAdd(product, "orders")}
          className="press flex h-11 items-center justify-center gap-1.5 text-[11px] font-semibold text-stone-500 active:bg-stone-50"
        >
          <ShoppingBag size={14} className="text-amber-600" /> Order +1
        </button>
        <button
          type="button"
          onClick={() => quickAdd(product, "sold")}
          disabled={outOfStock}
          className="press flex h-11 items-center justify-center gap-1.5 text-[11px] font-semibold text-stone-500 active:bg-stone-50 disabled:opacity-40"
        >
          <Check size={14} className="text-emerald-600" /> Sold +1
        </button>
      </div>
    </article>
  );
}
