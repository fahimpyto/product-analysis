"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_SETTINGS,
  type ActivityLog,
  type CounterField,
  type Product,
  type ProductInput,
  type Settings,
  type StoreState,
} from "./types";

const STORAGE_KEY = "aniqa:store:v1";
const LOG_LIMIT = 3000;
const EMPTY: StoreState = {
  products: [],
  logs: [],
  settings: DEFAULT_SETTINGS,
};

let state: StoreState | null = null;
let storageBound = false;
const listeners = new Set<() => void>();

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function num(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function sanitizeProduct(raw: unknown): Product | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = text(r.name).trim();
  if (!name) return null;
  const now = new Date().toISOString();
  return {
    id: text(r.id) || makeId(),
    uid: text(r.uid).trim() || "D001",
    name,
    buyingPrice: num(r.buyingPrice),
    sellingPrice: num(r.sellingPrice),
    stock: Math.floor(num(r.stock)),
    impressions: Math.floor(num(r.impressions)),
    orders: Math.floor(num(r.orders)),
    sold: Math.floor(num(r.sold)),
    imageUrl: text(r.imageUrl) || undefined,
    createdAt: text(r.createdAt) || now,
    updatedAt: text(r.updatedAt) || now,
  };
}

function sanitizeLog(raw: unknown): ActivityLog | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const action = text(r.action);
  if (
    !["impression", "order", "sold", "stock", "created", "edited"].includes(
      action,
    )
  ) {
    return null;
  }
  return {
    id: text(r.id) || makeId(),
    productId: text(r.productId),
    productUid: text(r.productUid),
    productName: text(r.productName),
    action: action as ActivityLog["action"],
    quantity: Math.trunc(Number(r.quantity) || 0),
    at: text(r.at) || new Date().toISOString(),
  };
}

function sanitize(raw: unknown): StoreState {
  if (!raw || typeof raw !== "object") return EMPTY;
  const r = raw as Record<string, unknown>;
  const products = Array.isArray(r.products)
    ? r.products.map(sanitizeProduct).filter((p): p is Product => p !== null)
    : [];
  const logs = Array.isArray(r.logs)
    ? r.logs
        .map(sanitizeLog)
        .filter((l): l is ActivityLog => l !== null)
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, LOG_LIMIT)
    : [];
  const settingsRaw =
    r.settings && typeof r.settings === "object"
      ? (r.settings as Record<string, unknown>)
      : {};
  return {
    products,
    logs,
    settings: {
      shopName:
        text(settingsRaw.shopName, DEFAULT_SETTINGS.shopName).trim() ||
        DEFAULT_SETTINGS.shopName,
      currency:
        text(settingsRaw.currency, DEFAULT_SETTINGS.currency).trim() ||
        DEFAULT_SETTINGS.currency,
    },
  };
}

function read(): StoreState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return sanitize(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function bindStorage() {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    state = read();
    emit();
  });
}

export function getSnapshot(): StoreState {
  if (!state) state = read();
  return state;
}

function getServerSnapshot(): StoreState {
  return EMPTY;
}

export function subscribe(listener: () => void): () => void {
  bindStorage();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore(): StoreState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function commit(next: StoreState) {
  const previous = state;
  const capped: StoreState = { ...next, logs: next.logs.slice(0, LOG_LIMIT) };
  state = capped;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(capped));
  } catch {
    state = previous;
    throw new Error(
      "Could not save. Your browser storage is full — try a smaller photo or export and clear old data.",
    );
  }
  emit();
}

function pushLog(
  logs: ActivityLog[],
  product: Product,
  action: ActivityLog["action"],
  quantity: number,
): ActivityLog[] {
  const entry: ActivityLog = {
    id: makeId(),
    productId: product.id,
    productUid: product.uid,
    productName: product.name,
    action,
    quantity,
    at: new Date().toISOString(),
  };
  return [entry, ...logs];
}

export function nextProductUid(products: Pick<Product, "uid">[]): string {
  let max = 0;
  for (const product of products) {
    const match = product.uid.match(/(\d+)/);
    if (match) max = Math.max(max, Number.parseInt(match[1], 10));
  }
  return `D${String(max + 1).padStart(3, "0")}`;
}

export function addProduct(input: ProductInput): Product {
  const current = getSnapshot();
  const now = new Date().toISOString();
  const product: Product = {
    id: makeId(),
    uid: input.uid.trim() || nextProductUid(current.products),
    name: input.name.trim(),
    buyingPrice: num(input.buyingPrice),
    sellingPrice: num(input.sellingPrice),
    stock: Math.floor(num(input.stock)),
    impressions: 0,
    orders: 0,
    sold: 0,
    imageUrl: input.imageUrl,
    createdAt: now,
    updatedAt: now,
  };
  commit({
    ...current,
    products: [product, ...current.products],
    logs: pushLog(current.logs, product, "created", 0),
  });
  return product;
}

export function updateProduct(
  id: string,
  patch: Partial<Omit<Product, "id" | "createdAt">>,
): Product {
  const current = getSnapshot();
  const existing = current.products.find((p) => p.id === id);
  if (!existing) throw new Error("Product not found.");
  const updated: Product = {
    ...existing,
    ...patch,
    uid: (patch.uid ?? existing.uid).trim() || existing.uid,
    name: (patch.name ?? existing.name).trim() || existing.name,
    buyingPrice: num(patch.buyingPrice ?? existing.buyingPrice),
    sellingPrice: num(patch.sellingPrice ?? existing.sellingPrice),
    stock: Math.floor(num(patch.stock ?? existing.stock)),
    updatedAt: new Date().toISOString(),
  };
  const stockChanged = updated.stock !== existing.stock;
  let logs = current.logs;
  if (stockChanged) {
    const diff = updated.stock - existing.stock;
    const entry: ActivityLog = {
      id: makeId(),
      productId: updated.id,
      productUid: updated.uid,
      productName: updated.name,
      action: "stock",
      quantity: diff,
      at: new Date().toISOString(),
    };
    logs = [entry, ...logs];
  }
  commit({
    ...current,
    products: current.products.map((p) => (p.id === id ? updated : p)),
    logs,
  });
  return updated;
}

export function deleteProduct(id: string) {
  const current = getSnapshot();
  commit({
    ...current,
    products: current.products.filter((p) => p.id !== id),
  });
}

export function incrementProduct(
  id: string,
  field: CounterField,
  amount: number,
): { applied: number; product: Product; logId: string } {
  const current = getSnapshot();
  const existing = current.products.find((p) => p.id === id);
  if (!existing) throw new Error("Product not found.");

  const requested = Math.max(1, Math.floor(amount));
  let applied = requested;

  if (field === "sold") {
    applied = Math.min(requested, existing.stock);
    if (applied <= 0) throw new Error("Out of stock — restock this item first.");
  }

  const updated: Product = {
    ...existing,
    impressions:
      field === "impressions" ? existing.impressions + applied : existing.impressions,
    orders: field === "orders" ? existing.orders + applied : existing.orders,
    sold: field === "sold" ? existing.sold + applied : existing.sold,
    stock: field === "sold" ? existing.stock - applied : existing.stock,
    updatedAt: new Date().toISOString(),
  };

  const action: ActivityLog["action"] =
    field === "impressions" ? "impression" : field === "orders" ? "order" : "sold";
  const log: ActivityLog = {
    id: makeId(),
    productId: updated.id,
    productUid: updated.uid,
    productName: updated.name,
    action,
    quantity: applied,
    at: new Date().toISOString(),
  };

  commit({
    ...current,
    products: current.products.map((p) => (p.id === id ? updated : p)),
    logs: [log, ...current.logs],
  });
  return { applied, product: updated, logId: log.id };
}

const UNDOABLE: ActivityLog["action"][] = ["impression", "order", "sold", "stock"];

export function undoLog(logId: string): boolean {
  const current = getSnapshot();
  const log = current.logs.find((l) => l.id === logId);
  if (!log || !UNDOABLE.includes(log.action)) return false;
  const product = current.products.find((p) => p.id === log.productId);
  if (!product) return false;

  const updated: Product = { ...product, updatedAt: new Date().toISOString() };
  if (log.action === "impression") {
    updated.impressions = Math.max(0, product.impressions - log.quantity);
  } else if (log.action === "order") {
    updated.orders = Math.max(0, product.orders - log.quantity);
  } else if (log.action === "sold") {
    updated.sold = Math.max(0, product.sold - log.quantity);
    updated.stock = product.stock + log.quantity;
  } else if (log.action === "stock") {
    updated.stock = Math.max(0, product.stock - log.quantity);
  }

  commit({
    ...current,
    products: current.products.map((p) => (p.id === product.id ? updated : p)),
    logs: current.logs.filter((l) => l.id !== logId),
  });
  return true;
}

export function updateSettings(patch: Partial<Settings>) {
  const current = getSnapshot();
  commit({
    ...current,
    settings: {
      shopName: (patch.shopName ?? current.settings.shopName).trim() || "Aniqa",
      currency: (patch.currency ?? current.settings.currency).trim() || "৳",
    },
  });
}

export function clearAll() {
  commit({ ...EMPTY, settings: getSnapshot().settings });
}

type DemoSpec = {
  name: string;
  uid: string;
  buyingPrice: number;
  sellingPrice: number;
  stock: number;
  impressions: number;
  orders: number;
  sold: number;
};

export function seedDemoData() {
  const now = Date.now();
  const specs: DemoSpec[] = [
    { name: "Rose Linen Midi Dress", uid: "D001", buyingPrice: 1200, sellingPrice: 2200, stock: 18, impressions: 1480, orders: 96, sold: 61 },
    { name: "Emerald Satin Gown", uid: "D002", buyingPrice: 2600, sellingPrice: 4800, stock: 7, impressions: 920, orders: 54, sold: 33 },
    { name: "Ivory Cotton Kurti", uid: "D003", buyingPrice: 850, sellingPrice: 1600, stock: 32, impressions: 760, orders: 41, sold: 29 },
    { name: "Black Chiffon Party Dress", uid: "D004", buyingPrice: 1800, sellingPrice: 3400, stock: 4, impressions: 1180, orders: 72, sold: 44 },
    { name: "Peach Floral Maxi", uid: "D005", buyingPrice: 1400, sellingPrice: 2600, stock: 11, impressions: 540, orders: 24, sold: 14 },
    { name: "Navy Office Sheath Dress", uid: "D006", buyingPrice: 1600, sellingPrice: 2900, stock: 0, impressions: 610, orders: 33, sold: 21 },
  ];

  const products: Product[] = [];
  let logs: ActivityLog[] = [];

  specs.forEach((spec, index) => {
    const createdAt = new Date(now - (26 - index) * 86400000).toISOString();
    const product: Product = {
      id: makeId(),
      uid: spec.uid,
      name: spec.name,
      buyingPrice: spec.buyingPrice,
      sellingPrice: spec.sellingPrice,
      stock: spec.stock,
      impressions: spec.impressions,
      orders: spec.orders,
      sold: spec.sold,
      createdAt,
      updatedAt: createdAt,
    };
    products.push(product);

    const entriesFor = (
      action: ActivityLog["action"],
      total: number,
      days: number,
    ): ActivityLog[] => {
      const entries: ActivityLog[] = [];
      let left = total;
      for (let day = days - 1; day >= 0 && left > 0; day--) {
        const average = Math.ceil(left / (day + 1));
        const share = Math.max(
          1,
          Math.min(left, Math.round(average * (0.5 + Math.random()))),
        );
        const at = new Date(
          now -
            day * 86400000 -
            Math.floor(Math.random() * 9) * 3600000,
        ).toISOString();
        entries.push({
          id: makeId(),
          productId: product.id,
          productUid: product.uid,
          productName: product.name,
          action,
          quantity: share,
          at,
        });
        left -= share;
      }
      return entries;
    };

    logs.push(
      ...entriesFor("impression", spec.impressions, 14),
      ...entriesFor("order", spec.orders, 10),
      ...entriesFor("sold", spec.sold, 10),
    );
  });

  logs = logs.sort((a, b) => b.at.localeCompare(a.at));
  commit({ ...getSnapshot(), products, logs });
}

export function exportStore(): StoreState {
  return getSnapshot();
}

export function importStore(raw: unknown): { products: number; logs: number } {
  const incoming = sanitize(raw);
  if (incoming.products.length === 0) {
    throw new Error("No products found in that backup file.");
  }
  const current = getSnapshot();
  commit({
    products: incoming.products,
    logs: incoming.logs,
    settings: incoming.settings.shopName
      ? incoming.settings
      : current.settings,
  });
  return { products: incoming.products.length, logs: incoming.logs.length };
}
