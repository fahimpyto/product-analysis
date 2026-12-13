"use client";

import {
  Check,
  Eye,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Undo2,
} from "lucide-react";
import { relativeTime } from "@/lib/format";
import type { ActivityLog } from "@/lib/types";

const META = {
  impression: {
    icon: Eye,
    tone: "bg-sky-50 text-sky-600",
    label: (qty: number) => `+${qty} view${qty === 1 ? "" : "s"}`,
  },
  order: {
    icon: ShoppingBag,
    tone: "bg-amber-50 text-amber-600",
    label: (qty: number) => `+${qty} order${qty === 1 ? "" : "s"}`,
  },
  sold: {
    icon: Check,
    tone: "bg-emerald-50 text-emerald-600",
    label: (qty: number) => `+${qty} sold`,
  },
  stock: {
    icon: Package,
    tone: "bg-stone-100 text-stone-600",
    label: (qty: number) =>
      qty >= 0 ? `+${qty} stock` : `${qty} stock`,
  },
  created: {
    icon: Plus,
    tone: "bg-brand-50 text-brand-600",
    label: () => "Product added",
  },
  edited: {
    icon: Pencil,
    tone: "bg-stone-100 text-stone-600",
    label: () => "Details updated",
  },
} as const;

export function activityLabel(log: ActivityLog): string {
  return META[log.action].label(log.quantity);
}

export default function ActivityRow({
  log,
  onUndo,
  showProduct = true,
}: {
  log: ActivityLog;
  onUndo?: () => void;
  showProduct?: boolean;
}) {
  const meta = META[log.action];
  const Icon = meta.icon;
  const undoable =
    log.action === "impression" ||
    log.action === "order" ||
    log.action === "sold" ||
    log.action === "stock";

  return (
    <div className="flex items-center gap-3 py-2.5">
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.tone}`}
      >
        <Icon size={16} />
      </span>
      <div className="min-w-0 flex-1">
        {showProduct ? (
          <p className="truncate text-[13px] font-medium leading-tight">
            {log.productName}
          </p>
        ) : null}
        <p className={`text-[11px] text-stone-600 ${showProduct ? "mt-0.5" : ""}`}>
          {meta.label(log.quantity)}
          <span className="text-stone-400"> · </span>
          {relativeTime(log.at)}
        </p>
      </div>
      {onUndo && undoable ? (
        <button
          type="button"
          onClick={onUndo}
          aria-label={`Undo ${meta.label(log.quantity)} for ${log.productName}`}
          className="press flex shrink-0 items-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold text-stone-400 hover:bg-stone-100 hover:text-stone-600"
        >
          <Undo2 size={13} /> Undo
        </button>
      ) : null}
    </div>
  );
}
