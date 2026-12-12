"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { History, X } from "lucide-react";
import ActivityRow from "@/components/ActivityRow";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { dayKey, dayLabel } from "@/lib/format";
import { undoLog, useStore } from "@/lib/store";
import { showToast } from "@/lib/toast";
import { useHydrated } from "@/lib/use-hydrated";

type Filter = "all" | "impression" | "order" | "sold";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "impression", label: "Views" },
  { key: "order", label: "Orders" },
  { key: "sold", label: "Sold" },
];

function ActivityContent() {
  const hydrated = useHydrated();
  const { logs, products } = useStore();
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState<Filter>("all");
  const [productId, setProductId] = useState<string | null>(() =>
    searchParams.get("product"),
  );
  const [limit, setLimit] = useState(80);

  const filteredProduct = productId
    ? products.find((product) => product.id === productId)
    : undefined;

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      if (productId && log.productId !== productId) return false;
      if (filter !== "all" && log.action !== filter) return false;
      return true;
    });
  }, [logs, filter, productId]);

  const visible = useMemo(
    () => filtered.slice(0, limit),
    [filtered, limit],
  );

  const groups = useMemo(() => {
    const map = new Map<string, typeof visible>();
    for (const log of visible) {
      const key = dayKey(log.at);
      const list = map.get(key);
      if (list) list.push(log);
      else map.set(key, [log]);
    }
    return [...map.entries()].map(([key, items]) => ({
      key,
      label: dayLabel(items[0].at),
      items,
    }));
  }, [visible]);

  const remaining = filtered.length - visible.length;

  return (
    <>
      <PageHeader
        title="Activity"
        subtitle={`${filtered.length} ${filtered.length === 1 ? "record" : "records"}`}
        back="/"
      />

      <div className="px-5">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setFilter(item.key);
                setLimit(80);
              }}
              className={`press shrink-0 rounded-full px-3.5 py-2.5 text-xs font-semibold ${
                filter === item.key
                  ? "bg-stone-900 text-white"
                  : "border border-stone-200 bg-white text-stone-600"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {productId ? (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-brand-50 px-3 py-2 text-[11px] font-medium text-brand-700">
            <span className="truncate">
              Showing: {filteredProduct?.name ?? "deleted product"}
            </span>
            <button
              type="button"
              onClick={() => {
                setProductId(null);
                setLimit(80);
              }}
              aria-label="Clear product filter"
              className="press shrink-0 rounded-full p-1 hover:bg-brand-100"
            >
              <X size={13} />
            </button>
          </div>
        ) : null}

        {!hydrated ? (
          <div className="mt-8 flex justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-stone-200 border-t-brand-600" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={<History size={24} />}
              title="No activity here"
              description="Every view, order and sale you record will show up on this page with an undo option."
            >
              <Link
                href="/products"
                className="press flex h-12 w-full items-center justify-center rounded-2xl bg-brand-600 text-sm font-semibold text-white"
              >
                Open products
              </Link>
            </EmptyState>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {groups.map((group) => (
              <section
                key={group.key}
                className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft"
              >
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-400">
                    {group.label}
                  </h2>
                  <span className="text-[10px] text-stone-300">
                    {group.items.length} records
                  </span>
                </div>
                <div className="mt-1 divide-y divide-stone-100">
                  {group.items.map((log) => (
                    <ActivityRow
                      key={log.id}
                      log={log}
                      onUndo={() => {
                        if (undoLog(log.id)) {
                          showToast("Change undone");
                        } else {
                          showToast(
                            "This change can’t be undone — the product was deleted.",
                          );
                        }
                      }}
                    />
                  ))}
                </div>
              </section>
            ))}

            {remaining > 0 ? (
              <button
                type="button"
                onClick={() => setLimit((current) => current + 100)}
                className="press flex h-12 w-full items-center justify-center rounded-2xl border border-stone-200 bg-white text-xs font-semibold text-stone-600"
              >
                Load older activity ({remaining} more)
              </button>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}

function ActivityFallback() {
  return (
    <>
      <PageHeader title="Activity" subtitle="Loading history…" back="/" />
      <div className="px-5">
        <div className="h-10 animate-pulse rounded-full bg-stone-200/60" />
        <div className="mt-4 h-48 animate-pulse rounded-3xl bg-stone-200/60" />
      </div>
    </>
  );
}

export default function ActivityPage() {
  return (
    <Suspense fallback={<ActivityFallback />}>
      <ActivityContent />
    </Suspense>
  );
}
