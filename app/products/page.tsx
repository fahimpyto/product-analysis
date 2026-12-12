"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  PackageSearch,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import ProductCard from "@/components/ProductCard";
import { orderRate } from "@/lib/metrics";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";

type Filter = "all" | "low" | "out";
type Sort = "recent" | "name" | "sold" | "views" | "stock" | "conversion";

const SORT_LABELS: Record<Sort, string> = {
  recent: "Recently added",
  name: "Name A–Z",
  sold: "Most sold",
  views: "Most viewed",
  stock: "Lowest stock",
  conversion: "Best order rate",
};

function ProductsContent() {
  const hydrated = useHydrated();
  const { products, settings } = useStore();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>(() =>
    searchParams.get("low") === "1" ? "low" : "all",
  );
  const [sort, setSort] = useState<Sort>("recent");
  const [sortOpen, setSortOpen] = useState(false);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    let list = products.filter((product) => {
      if (term) {
        const haystack = `${product.name} ${product.uid}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      if (filter === "low") return product.stock > 0 && product.stock <= 5;
      if (filter === "out") return product.stock === 0;
      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "name":
          return a.name.localeCompare(b.name);
        case "sold":
          return b.sold - a.sold;
        case "views":
          return b.impressions - a.impressions;
        case "stock":
          return a.stock - b.stock;
        case "conversion":
          return orderRate(b) - orderRate(a);
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
    return list;
  }, [products, query, filter, sort]);

  const filterChips: { key: Filter; label: string; count?: number }[] = [
    { key: "all", label: "All", count: products.length },
    {
      key: "low",
      label: "Low stock",
      count: products.filter((p) => p.stock > 0 && p.stock <= 5).length,
    },
    {
      key: "out",
      label: "Out of stock",
      count: products.filter((p) => p.stock === 0).length,
    },
  ];

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${products.length} ${products.length === 1 ? "dress" : "dresses"} in your catalog`}
        action={
          <Link
            href="/products/add"
            aria-label="Add product"
            className="press grid h-10 w-10 place-items-center rounded-full bg-brand-600 text-white shadow-md shadow-brand-600/25"
          >
            <Plus size={20} />
          </Link>
        }
      />

      <div className="px-5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or UID"
              className="h-12 w-full rounded-2xl border border-stone-200 bg-white pl-10 pr-10 text-[15px] outline-none transition placeholder:text-stone-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              inputMode="search"
              enterKeyHint="search"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="press absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-stone-400 hover:bg-stone-100"
              >
                <X size={15} />
              </button>
            ) : null}
          </div>

          <button
            type="button"
            aria-label="Change sorting"
            onClick={() => setSortOpen((open) => !open)}
            className={`press grid h-12 w-12 shrink-0 place-items-center rounded-2xl border bg-white ${
              sortOpen ? "border-brand-300 text-brand-600" : "border-stone-200 text-stone-500"
            }`}
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>

        <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar">
          {filterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              className={`press shrink-0 rounded-full px-3.5 py-2.5 text-xs font-semibold ${
                filter === chip.key
                  ? "bg-stone-900 text-white"
                  : "border border-stone-200 bg-white text-stone-600"
              }`}
            >
              {chip.label}
              {chip.count ? (
                <span
                  className={`ml-1.5 ${
                    filter === chip.key ? "text-white/60" : "text-stone-400"
                  }`}
                >
                  {chip.count}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {sortOpen ? (
          <div className="mt-2.5 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-soft">
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setSort(value as Sort);
                  setSortOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] ${
                  sort === value
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "text-stone-600 hover:bg-stone-50"
                }`}
              >
                {label}
                {sort === value ? <ArrowUpDown size={14} /> : null}
              </button>
            ))}
          </div>
        ) : null}

        <p className="mt-2 text-[11px] text-stone-400">
          {visible.length} shown · {SORT_LABELS[sort]}
        </p>

        {!hydrated ? (
          <div className="mt-9 flex justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-stone-200 border-t-brand-600" />
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-4">
            {products.length === 0 ? (
              <EmptyState
                icon={<PackageSearch size={24} />}
                title="Your catalog is empty"
                description="Add your first dress — name, prices and stock are enough to begin."
              >
                <Link
                  href="/products/add"
                  className="press flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-sm font-semibold text-white"
                >
                  <Plus size={17} /> Add product
                </Link>
              </EmptyState>
            ) : (
              <EmptyState
                icon={<Search size={24} />}
                title="Nothing matches"
                description="Try a different search, or clear the filters to see everything."
              >
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                  className="press h-11 rounded-2xl bg-stone-900 px-5 text-sm font-semibold text-white"
                >
                  Clear filters
                </button>
              </EmptyState>
            )}
          </div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {visible.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={settings.currency}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function ProductsFallback() {
  return (
    <>
      <PageHeader title="Products" subtitle="Loading your catalog…" />
      <div className="px-5">
        <div className="h-12 animate-pulse rounded-2xl bg-stone-200/60" />
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="h-40 animate-pulse rounded-3xl bg-stone-200/60" />
          <div className="h-40 animate-pulse rounded-3xl bg-stone-200/60" />
        </div>
      </div>
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <ProductsContent />
    </Suspense>
  );
}
