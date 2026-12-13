"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Download,
  Eye,
  FileJson,
  Package,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import RankList from "@/components/RankList";
import {
  buildAiPrompt,
  copyText,
  exportExcel,
  exportJson,
} from "@/lib/export";
import { money, PERIOD_LABELS, periodStart, type Period } from "@/lib/format";
import { lowStock, orderRate, percent, salesRate } from "@/lib/metrics";
import { useStore } from "@/lib/store";
import { showToast } from "@/lib/toast";
import { useHydrated } from "@/lib/use-hydrated";

type Agg = {
  id: string;
  name: string;
  uid: string;
  views: number;
  orders: number;
  sold: number;
};

export default function ReportsPage() {
  const hydrated = useHydrated();
  const { products, logs, settings } = useStore();
  const [period, setPeriod] = useState<Period>("7d");

  const start = periodStart(period);

  const { rankings, totals } = useMemo(() => {
    const map = new Map<string, Agg>();
    for (const product of products) {
      map.set(product.id, {
        id: product.id,
        name: product.name,
        uid: product.uid,
        views: 0,
        orders: 0,
        sold: 0,
      });
    }

    for (const log of logs) {
      if (new Date(log.at).getTime() < start) continue;
      const entry = map.get(log.productId);
      if (!entry) continue;
      if (log.action === "impression") entry.views += log.quantity;
      else if (log.action === "order") entry.orders += log.quantity;
      else if (log.action === "sold") entry.sold += log.quantity;
    }

    const all = [...map.values()];
    const revenue = all.reduce((total, entry) => {
      const product = products.find((item) => item.id === entry.id);
      return total + entry.sold * (product?.sellingPrice ?? 0);
    }, 0);
    const profitValue = all.reduce((total, entry) => {
      const product = products.find((item) => item.id === entry.id);
      return (
        total +
        entry.sold * ((product?.sellingPrice ?? 0) - (product?.buyingPrice ?? 0))
      );
    }, 0);

    return {
      rankings: {
        sold: all.filter((entry) => entry.sold > 0).sort((a, b) => b.sold - a.sold),
        orders: all
          .filter((entry) => entry.orders > 0)
          .sort((a, b) => b.orders - a.orders),
        views: all
          .filter((entry) => entry.views > 0)
          .sort((a, b) => b.views - a.views),
      },
      totals: {
        views: all.reduce((total, entry) => total + entry.views, 0),
        orders: all.reduce((total, entry) => total + entry.orders, 0),
        sold: all.reduce((total, entry) => total + entry.sold, 0),
        revenue,
        profit: profitValue,
      },
    };
  }, [products, logs, start]);

  if (!hydrated) {
    return (
      <>
        <PageHeader title="Reports" />
        <div className="px-5">
          <div className="h-24 animate-pulse rounded-3xl bg-stone-200/60" />
          <div className="mt-4 h-56 animate-pulse rounded-3xl bg-stone-200/60" />
        </div>
      </>
    );
  }

  if (products.length === 0) {
    return (
      <>
        <PageHeader title="Reports" subtitle="Performance at a glance" />
        <div className="px-5">
          <EmptyState
            icon={<TrendingUp size={24} />}
            title="No data to report"
            description="Add a product and record a few views, orders and sales. Your rankings and conversion rates will appear here."
          >
            <Link
              href="/products/add"
              className="press flex h-12 w-full items-center justify-center rounded-2xl bg-brand-600 text-sm font-semibold text-white"
            >
              Add product
            </Link>
          </EmptyState>
        </div>
      </>
    );
  }

  const restock = lowStock(products);
  const currency = settings.currency;
  const overallOrderRate = totals.views > 0 ? totals.orders / totals.views : 0;
  const overallSalesRate = totals.orders > 0 ? totals.sold / totals.orders : 0;

  const conversionRows = [...products]
    .filter((product) => product.impressions > 0 || product.orders > 0)
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 12);

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle="See what sells, and what needs attention"
        action={
          <button
            type="button"
            aria-label="Download Excel report"
            onClick={() => {
              void exportExcel({ products, logs, settings });
              showToast("Excel report downloaded");
            }}
            className="press grid h-10 w-10 place-items-center rounded-full border border-stone-200/80 bg-white text-stone-600 shadow-sm"
          >
            <Download size={17} />
          </button>
        }
      />

      <div className="px-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-2xl bg-stone-200/60 p-1">
          {(Object.keys(PERIOD_LABELS) as Period[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPeriod(key)}
              className={`rounded-xl py-2.5 text-[11px] font-semibold transition ${
                period === key
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500"
              }`}
            >
              {PERIOD_LABELS[key]}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            {
              label: "Views",
              value: totals.views.toLocaleString("en-US"),
              sub: PERIOD_LABELS[period],
              icon: Eye,
              tone: "bg-sky-50 text-sky-600",
            },
            {
              label: "Orders",
              value: totals.orders.toLocaleString("en-US"),
              sub: `order rate ${percent(overallOrderRate)}`,
              icon: ShoppingBag,
              tone: "bg-amber-50 text-amber-600",
            },
            {
              label: "Sold",
              value: totals.sold.toLocaleString("en-US"),
              sub: `sales rate ${percent(overallSalesRate)}`,
              icon: Check,
              tone: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Revenue",
              value: money(totals.revenue, currency),
              sub: `profit ${money(totals.profit, currency)}`,
              icon: TrendingUp,
              tone: "bg-brand-50 text-brand-600",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-stone-200/70 bg-white p-3.5 shadow-soft"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`grid h-7 w-7 place-items-center rounded-lg ${stat.tone}`}
                >
                  <stat.icon size={14} />
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                  {stat.label}
                </p>
              </div>
              <p className="mt-2 truncate text-xl font-semibold tabular-nums leading-tight">
                {stat.value}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-stone-500">
                {stat.sub}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-3">
          <RankList
            title="Most sold"
            icon={<Check size={15} />}
            accent="bg-emerald-400"
            items={rankings.sold.map((entry) => ({
              id: entry.id,
              name: entry.name,
              value: entry.sold,
            }))}
            formatValue={(value) => `${value} sold`}
          />
          <RankList
            title="Most ordered"
            icon={<ShoppingBag size={15} />}
            accent="bg-amber-400"
            items={rankings.orders.map((entry) => ({
              id: entry.id,
              name: entry.name,
              value: entry.orders,
            }))}
            formatValue={(value) => `${value} orders`}
          />
          <RankList
            title="Most viewed"
            icon={<Eye size={15} />}
            accent="bg-sky-400"
            items={rankings.views.map((entry) => ({
              id: entry.id,
              name: entry.name,
              value: entry.views,
            }))}
            formatValue={(value) => `${value} views`}
          />
        </div>

        <section className="mt-5 rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
          <h2 className="text-sm font-semibold">Conversion by product</h2>
          <p className="mt-0.5 text-[11px] text-stone-400">
            All-time views, orders and sales
          </p>

          <div className="mt-3 space-y-3">
            {conversionRows.length === 0 ? (
              <p className="py-4 text-center text-xs text-stone-400">
                No views recorded yet.
              </p>
            ) : (
              conversionRows.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="block rounded-2xl bg-stone-50 px-3 py-2.5 active:bg-stone-100"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13px] font-medium">
                      {product.name}
                    </span>
                    <span className="shrink-0 text-[11px] tabular-nums text-stone-500">
                      {percent(orderRate(product))} order ·{" "}
                      {percent(salesRate(product))} sales
                    </span>
                  </div>
                  <div className="mt-1.5 flex gap-1.5">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200/70">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{
                          width:
                            orderRate(product) > 0
                              ? `${Math.min(100, Math.max(2, orderRate(product) * 100))}%`
                              : "0%",
                        }}
                      />
                    </div>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200/70">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{
                          width:
                            salesRate(product) > 0
                              ? `${Math.min(100, Math.max(2, salesRate(product) * 100))}%`
                              : "0%",
                        }}
                      />
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Package size={15} />
            </span>
            <h2 className="text-sm font-semibold">Restock soon</h2>
          </div>
          {restock.length === 0 ? (
            <p className="mt-3 text-xs text-stone-400">
              Every product has more than 5 pieces. Nice.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {restock.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2.5 text-[13px] active:bg-stone-100"
                >
                  <span className="truncate font-medium">{product.name}</span>
                  <span
                    className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      product.stock === 0
                        ? "bg-red-50 text-red-600"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              void exportJson({ products, logs, settings });
              showToast("AI-ready JSON downloaded");
            }}
            className="press flex h-12 items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white text-xs font-semibold text-stone-700"
          >
            <FileJson size={15} className="text-brand-500" /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              void copyText(buildAiPrompt({ products, logs, settings }));
              showToast("AI prompt copied with your data");
            }}
            className="press flex h-12 items-center justify-center gap-2 rounded-2xl bg-stone-900 text-xs font-semibold text-white"
          >
            <Sparkles size={15} /> Copy AI prompt
          </button>
        </section>
      </div>
    </>
  );
}
