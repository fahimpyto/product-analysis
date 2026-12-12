"use client";

import { incrementProduct, undoLog } from "./store";
import { showToast } from "./toast";
import type { CounterField, Product } from "./types";

const LABELS: Record<CounterField, string> = {
  impressions: "view",
  orders: "order",
  sold: "sale",
};

export function quickAdd(
  product: Product,
  field: CounterField,
  amount = 1,
): boolean {
  try {
    const result = incrementProduct(product.id, field, amount);
    const noun = LABELS[field];
    const partial = result.applied < amount ? " (limited by stock)" : "";
    const detail =
      field === "sold"
        ? `${result.applied} sold · ${result.product.stock} left${partial}`
        : `+${result.applied} ${noun}${result.applied === 1 ? "" : "s"}`;
    showToast(`${product.name}: ${detail}`, {
      onUndo: () => undoLog(result.logId),
    });
    return true;
  } catch (error) {
    showToast(
      error instanceof Error ? error.message : "Could not update that product.",
    );
    return false;
  }
}
