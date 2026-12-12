"use client";

import type { StoreState } from "./types";
import { fileStamp, formatDate, money } from "./format";
import {
  orderRate,
  percent,
  profit,
  revenue,
  salesRate,
  sellThrough,
  stockValue,
  sum,
  totalStock,
} from "./metrics";

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function productRows(state: StoreState) {
  return state.products.map((product) => ({
    UID: product.uid,
    "Product Name": product.name,
    "Buying Price": product.buyingPrice,
    "Selling Price": product.sellingPrice,
    Stock: product.stock,
    Impressions: product.impressions,
    Orders: product.orders,
    Sold: product.sold,
    "Order Rate": percent(orderRate(product)),
    "Sales Rate": percent(salesRate(product)),
    "Sell-through": percent(sellThrough(product)),
    "Stock Value": stockValue(product),
    Revenue: revenue(product),
    Profit: profit(product),
    Added: formatDate(product.createdAt),
  }));
}

export function activityRows(state: StoreState) {
  return state.logs.map((log) => ({
    Date: formatDate(log.at),
    Time: new Date(log.at).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }),
    UID: log.productUid,
    Product: log.productName,
    Action: log.action,
    Quantity: log.quantity,
  }));
}

export async function exportExcel(state: StoreState) {
  const XLSX = await import("xlsx");
  const workbook = XLSX.utils.book_new();

  const productsSheet = XLSX.utils.json_to_sheet(productRows(state));
  productsSheet["!cols"] = [
    { wch: 8 },
    { wch: 30 },
    { wch: 12 },
    { wch: 12 },
    { wch: 8 },
    { wch: 12 },
    { wch: 8 },
    { wch: 8 },
    { wch: 11 },
    { wch: 11 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(workbook, productsSheet, "Products");

  const summarySheet = XLSX.utils.aoa_to_sheet([
    ["Product Performance Summary"],
    [],
    ["Exported", new Date().toLocaleString("en-US")],
    ["Shop", state.settings.shopName],
    [],
    ["Total products", state.products.length],
    ["Total stock", totalStock(state.products)],
    ["Total impressions", sum(state.products, (p) => p.impressions)],
    ["Total orders", sum(state.products, (p) => p.orders)],
    ["Total sold", sum(state.products, (p) => p.sold)],
    [
      "Revenue (all time)",
      money(sum(state.products, revenue), state.settings.currency),
    ],
    [
      "Profit (all time)",
      money(sum(state.products, profit), state.settings.currency),
    ],
    [
      "Stock value",
      money(sum(state.products, stockValue), state.settings.currency),
    ],
  ]);
  summarySheet["!cols"] = [{ wch: 22 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

  if (state.logs.length > 0) {
    const activitySheet = XLSX.utils.json_to_sheet(activityRows(state));
    activitySheet["!cols"] = [
      { wch: 14 },
      { wch: 10 },
      { wch: 8 },
      { wch: 30 },
      { wch: 12 },
      { wch: 10 },
    ];
    XLSX.utils.book_append_sheet(workbook, activitySheet, "Activity");
  }

  XLSX.writeFile(workbook, `aniqa-products-${fileStamp()}.xlsx`);
}

function csvCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  return /[",\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
}

export function exportCsv(state: StoreState) {
  const rows = productRows(state);
  if (rows.length === 0) throw new Error("Nothing to export yet.");
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((header) => csvCell((row as Record<string, unknown>)[header]))
        .join(","),
    ),
  ];
  downloadBlob(
    `aniqa-products-${fileStamp()}.csv`,
    new Blob([`\uFEFF${lines.join("\n")}`], { type: "text/csv;charset=utf-8" }),
  );
}

export function aiPayload(state: StoreState) {
  return {
    shop: state.settings.shopName,
    exportedAt: new Date().toISOString(),
    summary: {
      products: state.products.length,
      stock: totalStock(state.products),
      impressions: sum(state.products, (p) => p.impressions),
      orders: sum(state.products, (p) => p.orders),
      sold: sum(state.products, (p) => p.sold),
      revenue: sum(state.products, revenue),
      profit: sum(state.products, profit),
      currency: state.settings.currency,
    },
    products: state.products.map((product) => ({
      uid: product.uid,
      name: product.name,
      buyingPrice: product.buyingPrice,
      sellingPrice: product.sellingPrice,
      stock: product.stock,
      impressions: product.impressions,
      orders: product.orders,
      sold: product.sold,
      orderRate: Number((orderRate(product) * 100).toFixed(2)),
      salesRate: Number((salesRate(product) * 100).toFixed(2)),
      revenue: revenue(product),
      profit: profit(product),
    })),
    activity: state.logs.slice(0, 1000).map((log) => ({
      at: log.at,
      uid: log.productUid,
      product: log.productName,
      action: log.action,
      quantity: log.quantity,
    })),
  };
}

export function exportJson(state: StoreState) {
  downloadBlob(
    `aniqa-data-${fileStamp()}.json`,
    new Blob([JSON.stringify(aiPayload(state), null, 2)], {
      type: "application/json",
    }),
  );
}

export function exportBackup(state: StoreState) {
  downloadBlob(
    `aniqa-backup-${fileStamp()}.json`,
    new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
  );
}

export function buildAiPrompt(state: StoreState): string {
  const payload = aiPayload(state);
  return [
    "You are a retail performance analyst for a dress shop.",
    "Analyse the JSON data below and reply with a short, practical report:",
    "1) Top 5 best-selling products and why they stand out",
    "2) Weak products (low conversion or no sales) with likely reasons",
    "3) High-demand products that need restocking soon (flag stock <= 5)",
    "4) Conversion problems (orders/impressions and sold/orders)",
    "5) Pricing or promotion suggestions using buying/selling prices",
    "6) Five concrete actions for this week, ranked by impact",
    "Use tables where helpful. Keep the language simple and business-focused.",
    "",
    "DATA:",
    JSON.stringify(payload, null, 2),
  ].join("\n");
}

export async function copyText(value: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const area = document.createElement("textarea");
    area.value = value;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

export function storageBytes(state: StoreState): number {
  return new Blob([JSON.stringify(state)]).size;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
