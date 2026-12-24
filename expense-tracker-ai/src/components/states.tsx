"use client";

import { Plus, ReceiptText } from "lucide-react";
import { useExpenses } from "./ExpensesProvider";
import { SAVE_FAILED, useUI } from "./UIProvider";

export function PageSkeleton() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Loading your expenses</span>
      <div className="h-9 w-48 rounded-lg bg-line" />
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card h-32" />
        ))}
      </div>
      <div className="card mt-4 h-80" />
    </div>
  );
}

/** Shown on both pages before anything has been recorded. */
export function FirstRun() {
  const { addSamples } = useExpenses();
  const { openAdd, notify } = useUI();
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <ReceiptText size={24} aria-hidden />
      </span>
      <h2 className="mt-5 text-xl font-semibold">No expenses yet</h2>
      <p className="mt-2 max-w-sm text-muted">
        Add your first expense to start seeing where your money goes. Everything stays in this
        browser.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn-primary" onClick={openAdd}>
          <Plus size={18} aria-hidden />
          Add expense
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            addSamples() ? notify("Sample data loaded") : notify(SAVE_FAILED, "error")
          }
        >
          Try sample data
        </button>
      </div>
    </div>
  );
}
