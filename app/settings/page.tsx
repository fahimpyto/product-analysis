"use client";

import { useRef, useState } from "react";
import {
  Check,
  Copy,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  HardDrive,
  Info,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import PageHeader from "@/components/PageHeader";
import ShopProfileForm from "@/components/ShopProfileForm";
import {
  buildAiPrompt,
  copyText,
  exportBackup,
  exportCsv,
  exportExcel,
  exportJson,
  formatBytes,
  storageBytes,
} from "@/lib/export";
import { clearAll, importStore, seedDemoData, useStore } from "@/lib/store";
import { showToast } from "@/lib/toast";
import { useHydrated } from "@/lib/use-hydrated";

type PendingImport = { data: unknown; products: number; logs: number };

export default function SettingsPage() {
  const hydrated = useHydrated();
  const { products, logs, settings } = useStore();
  const state = { products, logs, settings };

  const [confirmClear, setConfirmClear] = useState(false);
  const [pending, setPending] = useState<PendingImport | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const bytes = storageBytes(state);

  const guard = async (action: () => void | Promise<void>, success: string) => {
    try {
      await action();
      showToast(success);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text) as Record<string, unknown>;
      const productCount = Array.isArray(data.products) ? data.products.length : 0;
      const logCount = Array.isArray(data.logs) ? data.logs.length : 0;
      if (productCount === 0) {
        showToast("That backup has no products in it.");
        return;
      }
      setPending({ data, products: productCount, logs: logCount });
    } catch {
      showToast("That file isn’t a valid Aniqa backup.");
    }
  };

  if (!hydrated) {
    return (
      <>
        <PageHeader title="Settings" />
        <div className="px-5">
          <div className="h-40 animate-pulse rounded-3xl bg-stone-200/60" />
          <div className="mt-4 h-64 animate-pulse rounded-3xl bg-stone-200/60" />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Exports, backups and shop details"
      />

      <div className="space-y-4 px-5">
        <ShopProfileForm
          key={`${settings.shopName}|${settings.currency}`}
          settings={settings}
        />

        <section className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-soft">
          <div className="flex items-center gap-2 px-4 pt-4">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-stone-100 text-stone-600">
              <Download size={15} />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Export data</h2>
              <p className="text-[11px] text-stone-400">
                Take your numbers anywhere
              </p>
            </div>
          </div>

          <div className="mt-2 divide-y divide-stone-100 px-4 pb-2">
            <button
              type="button"
              onClick={() =>
                guard(() => exportExcel(state), "Excel report downloaded")
              }
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <FileSpreadsheet size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">
                  Excel workbook (.xlsx)
                </span>
                <span className="block text-[11px] text-stone-400">
                  Products, summary and full activity sheets
                </span>
              </span>
              <Download size={15} className="shrink-0 text-stone-300" />
            </button>

            <button
              type="button"
              onClick={() => guard(() => exportCsv(state), "CSV downloaded")}
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-sky-600">
                <FileJson size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">
                  Product CSV
                </span>
                <span className="block text-[11px] text-stone-400">
                  Conversion rates included, opens in any spreadsheet
                </span>
              </span>
              <Download size={15} className="shrink-0 text-stone-300" />
            </button>

            <button
              type="button"
              onClick={() => guard(() => exportJson(state), "JSON downloaded")}
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Database size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">
                  AI-ready JSON
                </span>
                <span className="block text-[11px] text-stone-400">
                  Products, rates, profit and recent activity
                </span>
              </span>
              <Download size={15} className="shrink-0 text-stone-300" />
            </button>

            <button
              type="button"
              onClick={() =>
                guard(
                  () => copyText(buildAiPrompt(state)),
                  "AI prompt copied with your data",
                )
              }
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-stone-900 text-white">
                <Sparkles size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">
                  Copy AI analysis prompt
                </span>
                <span className="block text-[11px] text-stone-400">
                  Paste into ChatGPT or Gemini for instant insights
                </span>
              </span>
              <Copy size={15} className="shrink-0 text-stone-300" />
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-soft">
          <div className="flex items-center gap-2 px-4 pt-4">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-stone-100 text-stone-600">
              <HardDrive size={15} />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Backup & data</h2>
              <p className="text-[11px] text-stone-400">
                Saved on this device · {formatBytes(bytes)} used
              </p>
            </div>
          </div>

          <div className="mt-2 divide-y divide-stone-100 px-4 pb-2">
            <button
              type="button"
              onClick={() =>
                guard(() => exportBackup(state), "Backup downloaded")
              }
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-stone-100 text-stone-600">
                <Download size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">
                  Download backup
                </span>
                <span className="block text-[11px] text-stone-400">
                  Everything, including photos
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-stone-100 text-stone-600">
                <Upload size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">
                  Restore backup
                </span>
                <span className="block text-[11px] text-stone-400">
                  Replaces current products with a backup file
                </span>
              </span>
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(event) => {
                void handleImportFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />

            {products.length === 0 ? (
              <button
                type="button"
                onClick={() => {
                  seedDemoData();
                  showToast("Sample catalog loaded");
                }}
                className="flex w-full items-center gap-3 py-3 text-left"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <RotateCcw size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium">
                    Load sample data
                  </span>
                  <span className="block text-[11px] text-stone-400">
                    Six demo dresses to explore the app
                  </span>
                </span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-red-600">
                  Clear all data
                </span>
                <span className="block text-[11px] text-stone-400">
                  Deletes products and activity on this device
                </span>
              </span>
            </button>
          </div>
        </section>

        <section className="rounded-3xl border border-brand-100 bg-brand-50/60 p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
              <Smartphone size={15} />
            </span>
            <h2 className="text-sm font-semibold text-brand-900">
              Use it like an app
            </h2>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-brand-800/80">
            <strong>iPhone:</strong> tap Share → Add to Home Screen.{" "}
            <strong>Android:</strong> tap the ⋮ menu → Install app. It opens
            full-screen and works without internet — your data stays on this
            device.
          </p>
        </section>

        <section className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-stone-100 text-stone-500">
              <Info size={15} />
            </span>
            <h2 className="text-sm font-semibold">About</h2>
          </div>
          <dl className="mt-3 space-y-2 text-[12px]">
            <div className="flex justify-between gap-3">
              <dt className="text-stone-400">App</dt>
              <dd className="font-medium">Aniqa Product Tracker</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-stone-400">Version</dt>
              <dd className="font-medium">1.0.0</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-stone-400">Products</dt>
              <dd className="font-medium">{products.length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-stone-400">Activity records</dt>
              <dd className="font-medium">{logs.length}</dd>
            </div>
          </dl>
          <p className="mt-3 flex items-start gap-1.5 rounded-2xl bg-stone-50 px-3 py-2 text-[11px] leading-relaxed text-stone-500">
            <Check size={13} className="mt-0.5 shrink-0 text-emerald-500" />
            No account needed. Photos are compressed automatically and stored
            locally, so this app keeps working offline. Download a backup
            before changing phones.
          </p>
        </section>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear everything?"
        message="All products, counters and activity history on this device will be deleted. Download a backup first if you might need it."
        confirmLabel="Clear all"
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearAll();
          setConfirmClear(false);
          showToast("All data cleared");
        }}
      />

      <ConfirmDialog
        open={pending !== null}
        title="Restore this backup?"
        message={`This will replace your current products with ${pending?.products ?? 0} products and ${pending?.logs ?? 0} activity records from the file.`}
        confirmLabel="Restore"
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (!pending) return;
          try {
            const result = importStore(pending.data);
            setPending(null);
            showToast(`Restored ${result.products} products`);
          } catch (error) {
            setPending(null);
            showToast(
              error instanceof Error ? error.message : "Could not restore backup.",
            );
          }
        }}
      />
    </>
  );
}
