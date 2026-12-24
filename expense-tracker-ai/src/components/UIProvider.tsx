"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import type { Expense } from "@/lib/types";
import { DeleteDialog } from "./DeleteDialog";
import { ExpenseDialog } from "./ExpenseDialog";

interface Toast {
  id: number;
  message: string;
  tone: "success" | "error";
}

interface UIContextValue {
  openAdd: () => void;
  openEdit: (expense: Expense) => void;
  openDelete: (expense: Expense) => void;
  notify: (message: string, tone?: Toast["tone"]) => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export const SAVE_FAILED =
  "Couldn't save. Your browser's storage is full or blocked. Free up space or allow site data, then try again.";

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [editor, setEditor] = useState<{ expense: Expense | null } | null>(null);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const notify = useCallback(
    (message: string, tone: Toast["tone"] = "success") =>
      setToast({ id: Date.now(), message, tone }),
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.tone === "error" ? 9000 : 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const value = useMemo<UIContextValue>(
    () => ({
      openAdd: () => setEditor({ expense: null }),
      openEdit: (expense) => setEditor({ expense }),
      openDelete: setDeleting,
      notify,
    }),
    [notify],
  );

  return (
    <UIContext.Provider value={value}>
      {children}
      {editor && <ExpenseDialog expense={editor.expense} onClose={() => setEditor(null)} />}
      {deleting && <DeleteDialog expense={deleting} onClose={() => setDeleting(null)} />}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-center md:bottom-6"
      >
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto flex max-w-md animate-rise items-center gap-3 rounded-lg bg-ink py-1 pl-4 pr-1 text-sm font-medium text-white shadow-lg"
          >
            {toast.tone === "error" ? (
              <CircleAlert className="shrink-0 text-[#ff9d97]" size={18} aria-hidden />
            ) : (
              <CircleCheck className="shrink-0 text-accent-tint" size={18} aria-hidden />
            )}
            <span className="py-2">{toast.message}</span>
            <button
              type="button"
              aria-label="Dismiss message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-white/70 hover:text-white focus-visible:outline-white"
              onClick={() => setToast(null)}
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </UIContext.Provider>
  );
}

export function useUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI must be used inside UIProvider");
  return context;
}
