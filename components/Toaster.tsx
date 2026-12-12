"use client";

import { Undo2, X } from "lucide-react";
import { dismissToast, useToast } from "@/lib/toast";

export default function Toaster() {
  const toast = useToast();
  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+6.5rem)] z-50 flex justify-center px-4">
      <div
        key={toast.id}
        role="status"
        className="animate-rise pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-2xl bg-stone-900/95 px-4 py-3 text-sm text-white shadow-float backdrop-blur"
      >
        <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
        {toast.onUndo ? (
          <button
            type="button"
            onClick={() => {
              toast.onUndo?.();
              dismissToast();
            }}
            className="press flex shrink-0 items-center gap-1 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold"
          >
            <Undo2 size={14} />
            {toast.undoLabel ?? "Undo"}
          </button>
        ) : null}
        <button
          type="button"
          aria-label="Dismiss"
          onClick={dismissToast}
          className="press shrink-0 rounded-lg p-1 text-white/60 hover:text-white"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
