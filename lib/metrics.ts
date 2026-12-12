import type { Product } from "./types";

export function orderRate(product: Pick<Product, "orders" | "impressions">) {
  return product.impressions > 0 ? product.orders / product.impressions : 0;
}

export function salesRate(product: Pick<Product, "sold" | "orders">) {
  return product.orders > 0 ? product.sold / product.orders : 0;
}

export function sellThrough(
  product: Pick<Product, "sold" | "stock">,
): number {
  const total = product.sold + product.stock;
  return total > 0 ? product.sold / total : 0;
}

export function stockValue(product: Pick<Product, "stock" | "buyingPrice">) {
  return product.stock * product.buyingPrice;
}

export function revenue(product: Pick<Product, "sold" | "sellingPrice">) {
  return product.sold * product.sellingPrice;
}

export function profit(product: Pick<Product, "sold" | "sellingPrice" | "buyingPrice">) {
  return product.sold * (product.sellingPrice - product.buyingPrice);
}

export function margin(
  product: Pick<Product, "sellingPrice" | "buyingPrice">,
): number {
  return product.sellingPrice > 0
    ? (product.sellingPrice - product.buyingPrice) / product.sellingPrice
    : 0;
}

export function percent(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "0%";
  const pct = value * 100;
  const rounded = pct >= 10 ? Math.round(pct) : Number(pct.toFixed(digits));
  return `${rounded}%`;
}

export function sum<T>(items: T[], pick: (item: T) => number): number {
  return items.reduce((total, item) => total + pick(item), 0);
}

export function totalStock(products: Product[]): number {
  return sum(products, (p) => p.stock);
}

export function lowStock(products: Product[], threshold = 5): Product[] {
  return products
    .filter((p) => p.stock <= threshold)
    .sort((a, b) => a.stock - b.stock);
}
