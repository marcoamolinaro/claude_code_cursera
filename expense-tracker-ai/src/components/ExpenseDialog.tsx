"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import { addDays, today } from "@/lib/dates";
import { CURRENCY_SYMBOL } from "@/lib/format";
import { CATEGORIES, type Expense } from "@/lib/types";
import {
  MAX_DESCRIPTION,
  validateExpense,
  type ExpenseFormErrors,
  type ExpenseFormValues,
} from "@/lib/validation";
import { CATEGORY_STYLE } from "./category";
import { Dialog } from "./Dialog";
import { useExpenses } from "./ExpensesProvider";
import { SAVE_FAILED, useUI } from "./UIProvider";

const FIELD_ORDER = ["amount", "description", "category", "date"] as const;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-danger">
      {message}
    </p>
  );
}

/** Adds a new expense, or edits `expense` when one is given. */
export function ExpenseDialog({
  expense,
  onClose,
}: {
  expense: Expense | null;
  onClose: () => void;
}) {
  const { addExpense, updateExpense } = useExpenses();
  const { notify } = useUI();
  const formRef = useRef<HTMLFormElement>(null);
  const now = today();

  const [values, setValues] = useState<ExpenseFormValues>(() =>
    expense
      ? {
          amount: (expense.amountCents / 100).toFixed(2),
          description: expense.description,
          category: expense.category,
          date: expense.date,
        }
      : { amount: "", description: "", category: "", date: now },
  );
  const [submitted, setSubmitted] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  // Errors stay quiet until the first submit, then update as the user fixes them.
  const errors: ExpenseFormErrors = submitted ? validateExpense(values, now).errors : {};

  const set = (field: keyof ExpenseFormValues, value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const describe = (field: keyof ExpenseFormValues) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const result = validateExpense(values, today());
    if (!result.data) {
      const first = FIELD_ORDER.find((field) => result.errors[field]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const saved = expense ? updateExpense(expense.id, result.data) : addExpense(result.data);
    if (!saved) {
      setSaveFailed(true);
      return;
    }
    notify(expense ? "Changes saved" : "Expense added");
    onClose();
  }

  return (
    <Dialog labelledBy="expense-title" className="max-w-lg" onClose={onClose}>
      <form ref={formRef} onSubmit={submit} noValidate>
        <header className="flex items-center justify-between py-4 pl-6 pr-4">
          <h2 id="expense-title" className="text-lg font-semibold">
            {expense ? "Edit expense" : "Add expense"}
          </h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={20} aria-hidden />
          </button>
        </header>

        <div className="space-y-5 px-6 pb-6">
          <div>
            <label htmlFor="amount" className="mb-1.5 block text-sm font-medium">
              Amount
            </label>
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-2xl text-muted"
              >
                {CURRENCY_SYMBOL}
              </span>
              <input
                id="amount"
                name="amount"
                data-autofocus
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                className="field !h-14 !pl-10 !text-2xl font-semibold"
                value={values.amount}
                onChange={(e) => set("amount", e.target.value)}
                {...describe("amount")}
              />
            </div>
            <FieldError id="amount-error" message={errors.amount} />
          </div>

          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
              Description
            </label>
            <input
              id="description"
              name="description"
              autoComplete="off"
              maxLength={MAX_DESCRIPTION}
              placeholder="What was it for?"
              className="field"
              value={values.description}
              onChange={(e) => set("description", e.target.value)}
              {...describe("description")}
            />
            <FieldError id="description-error" message={errors.description} />
          </div>

          <fieldset {...describe("category")}>
            <legend className="mb-1.5 text-sm font-medium">Category</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((category) => {
                const { color, Icon } = CATEGORY_STYLE[category];
                return (
                  <label
                    key={category}
                    className={`flex h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent hover:bg-paper has-[:checked]:border-accent has-[:checked]:bg-accent-soft ${
                      errors.category ? "border-danger" : "border-control/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={category}
                      className="sr-only"
                      checked={values.category === category}
                      onChange={() => set("category", category)}
                    />
                    <Icon
                      size={16}
                      aria-hidden
                      className="shrink-0"
                      style={{ color: `color-mix(in srgb, ${color} 70%, black)` }}
                    />
                    {category}
                  </label>
                );
              })}
            </div>
            <FieldError id="category-error" message={errors.category} />
          </fieldset>

          <div>
            <label htmlFor="date" className="mb-1.5 block text-sm font-medium">
              Date
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="date"
                name="date"
                type="date"
                min="1970-01-01"
                max={now}
                className="field basis-full sm:flex-1 sm:basis-0"
                value={values.date}
                onChange={(e) => set("date", e.target.value)}
                {...describe("date")}
              />
              <button
                type="button"
                className="btn-secondary !px-3"
                onClick={() => set("date", now)}
              >
                Today
              </button>
              <button
                type="button"
                className="btn-secondary !px-3"
                onClick={() => set("date", addDays(now, -1))}
              >
                Yesterday
              </button>
            </div>
            <FieldError id="date-error" message={errors.date} />
          </div>

          {saveFailed && (
            <p
              role="alert"
              className="rounded-lg bg-danger-soft p-3 text-sm font-medium text-danger"
            >
              {SAVE_FAILED}
            </p>
          )}
        </div>

        <footer className="flex justify-end gap-3 border-t border-line px-6 py-4">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {expense ? "Save changes" : "Add expense"}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
