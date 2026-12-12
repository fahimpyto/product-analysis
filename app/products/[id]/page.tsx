"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeftRight,
  Check,
  CircleDollarSign,
  Eye,
  Package,
  Pencil,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import ActivityRow from "@/components/ActivityRow";
import CounterRow from "@/components/CounterRow";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import ProductImage from "@/components/ProductImage";
import { money } from "@/lib/format";
import {
  margin,
  orderRate,
  percent,
  profit,
  revenue,
  salesRate,
  stockValue,
} from "@/lib/metrics";
import { quickAdd } from "@/lib/actions";
import { undoLog, useStore } from "@/lib/store";
import { showToast } from "@/lib/toast";
import { useHydrated } from "@/lib/use-hydrated";

function RateBar({
  label,
  formula,
  value,
  tone,
}: {
  label: string;
  formula: string;
  value: number;
  tone: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <p className="text-[13px] font-medium">{label}</p>
          <p className="text-[10px] text-stone-400">{formula}</p>
        </div>
        <p className="text-sm font-semibold tabular-nums">{percent(value)}</p>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100">
        <div
          className={`h-full rounded-full ${tone}`}
          style={{
            width:
              value > 0
                ? `${Math.min(100, Math.max(2, value * 100))}%`
                : "0%",
          }}
        />
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const hydrated = useHydrated();
  const params = useParams<{ id: string }>();
  const { products, logs, settings } = useStore();
  const product = products.find((item) => item.id === params.id);

  if (!hydrated) {
    return (
      <>
        <PageHeader title="Product" back="/products" />
        <div className="px-5">
          <div className="aspect-[16/10] animate-pulse rounded-3xl bg-stone-200/60" />
          <div className="mt-4 h-28 animate-pulse rounded-3xl bg-stone-200/60" />
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <PageHeader title="Product" back="/products" />
        <div className="px-5">
          <EmptyState
            icon={<Package size={24} />}
            title="Product not found"
            description="It may have been deleted. Your activity history is still available in reports."
          >
            <Link
              href="/products"
              className="press flex h-12 w-full items-center justify-center rounded-2xl bg-brand-600 text-sm font-semibold text-white"
            >
              Back to products
            </Link>
          </EmptyState>
        </div>
      </>
    );
  }

  const productLogs = logs.filter((log) => log.productId === product.id);
  const outOfStock = product.stock === 0;
  const currency = settings.currency;

  return (
    <>
      <PageHeader
        title={product.name}
        subtitle={`UID ${product.uid}`}
        back="/products"
        action={
          <Link
            href={`/products/${product.id}/edit`}
            aria-label="Edit product"
            className="press grid h-10 w-10 place-items-center rounded-full border border-stone-200/80 bg-white text-stone-600 shadow-sm"
          >
            <Pencil size={17} />
          </Link>
        }
      />

      <div className="px-5">
        <div className="overflow-hidden rounded-[28px] border border-stone-200/70 bg-white shadow-soft">
          <div className="aspect-[16/10] w-full bg-stone-100">
            <ProductImage
              src={product.imageUrl}
              name={product.name}
              iconSize={54}
            />
          </div>
          <div className="flex items-end justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                Selling price
              </p>
              <p className="mt-0.5 text-2xl font-semibold tracking-tight text-brand-700">
                {money(product.sellingPrice, currency)}
              </p>
              <p className="mt-0.5 text-[11px] text-stone-400">
                Bought at {money(product.buyingPrice, currency)} ·{" "}
                {percent(margin(product))} margin
              </p>
            </div>

            <Link
              href={`/products/${product.id}/edit`}
              className={`press flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold ${
                outOfStock
                  ? "bg-red-50 text-red-600"
                  : product.stock <= 5
                    ? "bg-amber-50 text-amber-700"
                    : "bg-stone-100 text-stone-600"
              }`}
            >
              <Package size={14} />
              {outOfStock ? "Out of stock" : `${product.stock} left`}
            </Link>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            {
              label: "Revenue",
              value: money(revenue(product), currency),
            },
            {
              label: "Profit",
              value: money(profit(product), currency),
            },
            {
              label: "Stock value",
              value: money(stockValue(product), currency),
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-stone-200/70 bg-white px-3 py-2.5 text-center shadow-soft"
            >
              <p className="truncate text-[13px] font-semibold tabular-nums">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-stone-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold">Record activity</h2>
          <p className="text-[11px] text-stone-400">One tap · undo anytime</p>
        </div>

        <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
          <CounterRow
            icon={<Eye size={19} />}
            label="Impressions"
            value={product.impressions}
            tone="sky"
            onAdd={(amount) => quickAdd(product, "impressions", amount)}
          />
          <CounterRow
            icon={<ShoppingBag size={19} />}
            label="Orders"
            value={product.orders}
            tone="amber"
            onAdd={(amount) => quickAdd(product, "orders", amount)}
          />
          <CounterRow
            icon={<Check size={19} />}
            label="Sold"
            value={product.sold}
            tone="emerald"
            disabled={outOfStock}
            onAdd={(amount) => quickAdd(product, "sold", amount)}
            hint={
              outOfStock ? "Restock to record a sale" : "Stock reduces automatically"
            }
          />
        </div>

        <section className="mt-5 rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-stone-100 text-stone-600">
              <TrendingUp size={15} />
            </span>
            <h2 className="text-sm font-semibold">Conversion</h2>
          </div>
          <div className="mt-4 space-y-4">
            <RateBar
              label="Order rate"
              formula="Orders ÷ Impressions"
              value={orderRate(product)}
              tone="bg-amber-400"
            />
            <RateBar
              label="Sales rate"
              formula="Sold ÷ Orders"
              value={salesRate(product)}
              tone="bg-emerald-400"
            />
          </div>
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-stone-50 px-3 py-2.5 text-[11px] text-stone-500">
            <span className="flex items-center gap-1.5">
              <ArrowLeftRight size={13} /> {product.impressions} views →{" "}
              {product.orders} orders → {product.sold} sold
            </span>
            <CircleDollarSign size={14} className="text-stone-400" />
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">This product’s activity</h2>
            <Link
              href={`/activity?product=${product.id}`}
              className="text-xs font-medium text-brand-600"
            >
              See all
            </Link>
          </div>
          {productLogs.length === 0 ? (
            <p className="py-6 text-center text-xs text-stone-400">
              No activity yet. Use the buttons above.
            </p>
          ) : (
            <div className="mt-1 divide-y divide-stone-100">
              {productLogs.slice(0, 6).map((log) => (
                <ActivityRow
                  key={log.id}
                  log={log}
                  showProduct={false}
                  onUndo={() => {
                    if (undoLog(log.id)) showToast("Last change undone");
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
