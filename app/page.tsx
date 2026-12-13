"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  ChevronRight,
  CircleDollarSign,
  Eye,
  Package,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import ActivityRow from "@/components/ActivityRow";
import EmptyState from "@/components/EmptyState";
import { greeting, money, todayLabel } from "@/lib/format";
import { lowStock, profit, sum, totalStock } from "@/lib/metrics";
import { seedDemoData, useStore } from "@/lib/store";
import { showToast } from "@/lib/toast";
import { useHydrated } from "@/lib/use-hydrated";

export default function DashboardPage() {
  const hydrated = useHydrated();
  const { products, logs, settings } = useStore();

  if (!hydrated) {
    return (
      <div className="px-5 pt-6">
        <div className="h-24 animate-pulse rounded-3xl bg-stone-200/60" />
        <div className="mt-4 h-40 animate-pulse rounded-3xl bg-stone-200/60" />
        <div className="mt-4 h-56 animate-pulse rounded-3xl bg-stone-200/60" />
      </div>
    );
  }

  const byId = new Map(products.map((product) => [product.id, product]));
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayLogs = logs.filter(
    (log) => new Date(log.at).getTime() >= startOfToday.getTime(),
  );

  const count = (action: "impression" | "order" | "sold") =>
    sum(
      todayLogs.filter((log) => log.action === action),
      (log) => log.quantity,
    );

  const soldToday = count("sold");
  const revenueToday = sum(
    todayLogs.filter((log) => log.action === "sold"),
    (log) => log.quantity * (byId.get(log.productId)?.sellingPrice ?? 0),
  );
  const profitToday = sum(
    todayLogs.filter((log) => log.action === "sold"),
    (log) => {
      const product = byId.get(log.productId);
      return product
        ? log.quantity * (product.sellingPrice - product.buyingPrice)
        : 0;
    },
  );

  const low = lowStock(products);

  const totalViews = sum(products, (product) => product.impressions);
  const totalOrders = sum(products, (product) => product.orders);
  const totalSold = sum(products, (product) => product.sold);
  const totalProfit = sum(products, profit);

  if (products.length === 0) {
    return (
      <>
        <header className="flex items-start justify-between gap-4 px-5 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
          <div>
            <p className="text-xs font-medium text-stone-500">{todayLabel()}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              {settings.shopName}
            </h1>
            <p className="mt-0.5 text-sm text-stone-600">
              Let’s record your first dress.
            </p>
          </div>
          <Link
            href="/settings"
            aria-label="Settings"
            className="press grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-base font-semibold text-white shadow-md shadow-brand-600/25"
          >
            {settings.shopName.slice(0, 1).toUpperCase()}
          </Link>
        </header>

        <div className="mt-4 px-5">
          <EmptyState
            icon={<Sparkles size={24} />}
            title="No products yet"
            description="Add a dress with its prices and opening stock. After that, recording a view, order or sale is one tap."
          >
            <div className="flex flex-col gap-2">
              <Link
                href="/products/add"
                className="press flex h-12 w-full items-center justify-center rounded-2xl bg-brand-600 text-sm font-semibold text-white shadow-lg shadow-brand-600/25"
              >
                Add first product
              </Link>
              <button
                type="button"
                onClick={() => {
                  seedDemoData();
                  showToast("Sample catalog loaded — explore freely");
                }}
                className="press flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white text-sm font-semibold text-stone-700"
              >
                <Sparkles size={16} className="text-brand-500" />
                Try with sample data
              </button>
            </div>
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      <header className="flex items-start justify-between gap-4 px-5 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <div>
          <p className="text-xs font-medium text-stone-500">{todayLabel()}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {greeting()}
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            {settings.shopName} · here’s today at a glance
          </p>
        </div>
        <Link
          href="/settings"
          aria-label="Settings"
          className="press grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-base font-semibold text-white shadow-md shadow-brand-600/25"
        >
          {settings.shopName.slice(0, 1).toUpperCase()}
        </Link>
      </header>

      <section className="mt-3 px-5">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-600 via-brand-700 to-[#5b1b36] p-5 text-white shadow-lg shadow-brand-900/15">
          <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-white/5" />

          <div className="relative">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
              Sales today
            </p>
            <p className="mt-1 text-[34px] font-semibold leading-none tracking-tight tabular-nums">
              {money(revenueToday, settings.currency)}
            </p>
            <p className="mt-2 text-xs text-white/70">
              {soldToday} sold · est. profit {money(profitToday, settings.currency)}
            </p>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-white/20 py-2.5 backdrop-blur-sm">
                <p className="text-lg font-semibold tabular-nums">
                  {count("impression")}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-white">
                  Views
                </p>
              </div>
              <div className="rounded-2xl bg-white/20 py-2.5 backdrop-blur-sm">
                <p className="text-lg font-semibold tabular-nums">
                  {count("order")}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-white">
                  Orders
                </p>
              </div>
              <div className="rounded-2xl bg-white/20 py-2.5 backdrop-blur-sm">
                <p className="text-lg font-semibold tabular-nums">{soldToday}</p>
                <p className="text-[10px] uppercase tracking-wider text-white">
                  Sold
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {low.length > 0 ? (
        <section className="mt-3 px-5">
          <Link
            href="/products?low=1"
            className="flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-amber-900 active:bg-amber-100"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-600">
              <AlertTriangle size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">
                {low.length} {low.length === 1 ? "item needs" : "items need"}{" "}
                restocking
              </p>
              <p className="truncate text-[11px] text-amber-700/80">
                {low
                  .slice(0, 3)
                  .map((product) => `${product.name} (${product.stock})`)
                  .join(" · ")}
              </p>
            </div>
            <ChevronRight size={16} className="shrink-0 text-amber-500" />
          </Link>
        </section>
      ) : null}

      <section className="mt-5 px-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold">All-time totals</h2>
          <Link
            href="/reports"
            className="flex items-center gap-0.5 text-xs font-medium text-brand-600"
          >
            Reports <ChevronRight size={13} />
          </Link>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {[
            {
              label: "Products",
              value: products.length.toLocaleString("en-US"),
              icon: Boxes,
              tone: "text-brand-600 bg-brand-50",
            },
            {
              label: "In stock",
              value: totalStock(products).toLocaleString("en-US"),
              icon: Package,
              tone: "text-stone-600 bg-stone-100",
            },
            {
              label: "Views",
              value: totalViews.toLocaleString("en-US"),
              icon: Eye,
              tone: "text-sky-600 bg-sky-50",
            },
            {
              label: "Orders",
              value: totalOrders.toLocaleString("en-US"),
              icon: ShoppingBag,
              tone: "text-amber-600 bg-amber-50",
            },
            {
              label: "Sold",
              value: totalSold.toLocaleString("en-US"),
              icon: TrendingUp,
              tone: "text-emerald-600 bg-emerald-50",
            },
            {
              label: "Profit",
              value: money(totalProfit, settings.currency),
              icon: CircleDollarSign,
              tone: "text-brand-600 bg-brand-50",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-stone-200/70 bg-white p-3 shadow-soft"
            >
              <span
                className={`grid h-7 w-7 place-items-center rounded-lg ${stat.tone}`}
              >
                <stat.icon size={14} />
              </span>
              <p className="mt-2 truncate text-[15px] font-semibold tabular-nums leading-tight">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-stone-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 px-5">
        <div className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent activity</h2>
            <Link
              href="/activity"
              className="flex items-center gap-0.5 text-xs font-medium text-brand-600"
            >
              See all <ChevronRight size={13} />
            </Link>
          </div>

          {logs.length === 0 ? (
            <p className="py-6 text-center text-xs text-stone-400">
              Nothing recorded yet. Open a product and tap +1.
            </p>
          ) : (
            <div className="mt-1 divide-y divide-stone-100">
              {logs.slice(0, 5).map((log) => (
                <ActivityRow key={log.id} log={log} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
