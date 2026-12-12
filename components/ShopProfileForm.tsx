"use client";

import { useState } from "react";
import { Store } from "lucide-react";
import { updateSettings } from "@/lib/store";
import { showToast } from "@/lib/toast";
import type { Settings } from "@/lib/types";

export default function ShopProfileForm({ settings }: { settings: Settings }) {
  const [shopName, setShopName] = useState(settings.shopName);
  const [currency, setCurrency] = useState(settings.currency);

  const dirty = shopName !== settings.shopName || currency !== settings.currency;

  return (
    <section className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-50 text-brand-600">
          <Store size={15} />
        </span>
        <h2 className="text-sm font-semibold">Shop profile</h2>
      </div>

      <div className="mt-3 space-y-3">
        <div>
          <label
            htmlFor="shopName"
            className="mb-1.5 block text-xs font-semibold text-stone-600"
          >
            Shop name
          </label>
          <input
            id="shopName"
            value={shopName}
            onChange={(event) => setShopName(event.target.value)}
            className="h-12 w-full rounded-2xl border border-stone-200 bg-white px-4 text-[15px] outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            placeholder="Aniqa"
          />
        </div>
        <div>
          <label
            htmlFor="currency"
            className="mb-1.5 block text-xs font-semibold text-stone-600"
          >
            Currency symbol
          </label>
          <input
            id="currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            maxLength={4}
            className="h-12 w-full rounded-2xl border border-stone-200 bg-white px-4 text-[15px] outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            placeholder="৳"
          />
        </div>
        <button
          type="button"
          disabled={!dirty}
          onClick={() => {
            updateSettings({ shopName, currency });
            showToast("Shop profile saved");
          }}
          className="press h-11 w-full rounded-2xl bg-brand-600 text-sm font-semibold text-white shadow-md shadow-brand-600/20 disabled:bg-stone-200 disabled:text-stone-400 disabled:shadow-none"
        >
          {dirty ? "Save profile" : "Saved"}
        </button>
      </div>
    </section>
  );
}
