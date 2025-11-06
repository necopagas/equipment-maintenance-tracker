"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type ToastVariant = "success" | "error" | "info";

export type Toast = {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number; // ms
};

type ToastContextValue = {
  notify: (t: Omit<Toast, "id">) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((ts) => ts.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((t: Omit<Toast, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const toast: Toast = { id, duration: 3000, variant: "info", ...t };
    setToasts((ts) => [...ts, toast]);
    if (toast.duration && toast.duration > 0) {
      setTimeout(() => remove(id), toast.duration);
    }
  }, [remove]);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg border px-4 py-3 shadow-md backdrop-blur-sm transition-all ${
              t.variant === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : t.variant === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-gray-200 bg-white text-gray-800"
            }`}
            role="status"
          >
            {t.title && <div className="text-sm font-semibold">{t.title}</div>}
            {t.description && <div className="mt-0.5 text-sm opacity-90">{t.description}</div>}
            <button
              onClick={() => remove(t.id)}
              className="absolute right-2 top-2 rounded p-1 text-xs text-gray-500 hover:bg-black/5"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
