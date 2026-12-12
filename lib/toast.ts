"use client";

import { useSyncExternalStore } from "react";

export type ToastState = {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
};

let current: ToastState | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ToastState | null {
  return current;
}

function getServerSnapshot(): ToastState | null {
  return null;
}

export function dismissToast() {
  if (timer) clearTimeout(timer);
  timer = null;
  current = null;
  emit();
}

export function showToast(
  message: string,
  options?: { undoLabel?: string; onUndo?: () => void; duration?: number },
) {
  if (timer) clearTimeout(timer);
  current = {
    id: Date.now(),
    message,
    undoLabel: options?.undoLabel,
    onUndo: options?.onUndo,
  };
  timer = setTimeout(
    () => {
      current = null;
      timer = null;
      emit();
    },
    options?.duration ?? (options?.onUndo ? 7000 : 3200),
  );
  emit();
}

export function useToast(): ToastState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
