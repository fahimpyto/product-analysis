export type CounterField = "impressions" | "orders" | "sold";

export type Product = {
  id: string;
  uid: string;
  name: string;
  buyingPrice: number;
  sellingPrice: number;
  stock: number;
  impressions: number;
  orders: number;
  sold: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
};

export type LogAction =
  | "impression"
  | "order"
  | "sold"
  | "stock"
  | "created"
  | "edited";

export type ActivityLog = {
  id: string;
  productId: string;
  productUid: string;
  productName: string;
  action: LogAction;
  quantity: number;
  at: string;
};

export type Settings = {
  shopName: string;
  currency: string;
};

export type StoreState = {
  products: Product[];
  logs: ActivityLog[];
  settings: Settings;
};

export type ProductInput = {
  uid: string;
  name: string;
  buyingPrice: number;
  sellingPrice: number;
  stock: number;
  imageUrl?: string;
};

export const DEFAULT_SETTINGS: Settings = {
  shopName: "Aniqa",
  currency: "৳",
};
