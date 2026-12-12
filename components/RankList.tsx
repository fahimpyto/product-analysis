import Link from "next/link";
import type { ReactNode } from "react";

export type RankItem = {
  id: string;
  name: string;
  value: number;
};

export default function RankList({
  title,
  icon,
  accent,
  items,
  formatValue = (value) => value.toLocaleString("en-US"),
  emptyText = "No activity in this period.",
}: {
  title: string;
  icon: ReactNode;
  accent: string;
  items: RankItem[];
  formatValue?: (value: number) => string;
  emptyText?: string;
}) {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <section className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-stone-100 text-stone-600">
          {icon}
        </span>
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>

      {items.length === 0 ? (
        <p className="mt-3 text-xs text-stone-400">{emptyText}</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {items.slice(0, 5).map((item, index) => (
            <li key={item.id}>
              <Link href={`/products/${item.id}`} className="group block">
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 shrink-0 text-center text-[11px] font-semibold text-stone-400">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13px] font-medium group-hover:text-brand-700">
                        {item.name}
                      </span>
                      <span className="shrink-0 text-[11px] tabular-nums text-stone-500">
                        {formatValue(item.value)}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className={`h-full rounded-full ${accent}`}
                        style={{ width: `${Math.max(6, (item.value / max) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
