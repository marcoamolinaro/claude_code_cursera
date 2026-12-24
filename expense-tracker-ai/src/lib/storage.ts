import { isValidISODate } from "./dates";
import { isCategory, type Expense } from "./types";

export const STORAGE_KEY = "expense-tracker:v1";
export const BACKUP_KEY = "expense-tracker:v1:backup";

function isExpense(value: unknown): value is Expense {
  if (typeof value !== "object" || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    isValidISODate(e.date) &&
    Number.isSafeInteger(e.amountCents) &&
    (e.amountCents as number) > 0 &&
    isCategory(e.category) &&
    typeof e.description === "string" &&
    typeof e.createdAt === "number"
  );
}

/** Reads stored JSON, keeping every valid record. `damaged` means something had to be skipped. */
export function parseStored(raw: string | null): { expenses: Expense[]; damaged: boolean } {
  if (raw === null) return { expenses: [], damaged: false };
  try {
    const rows: unknown = JSON.parse(raw)?.expenses;
    if (!Array.isArray(rows)) return { expenses: [], damaged: true };
    const expenses = rows.filter(isExpense);
    return { expenses, damaged: expenses.length !== rows.length };
  } catch {
    return { expenses: [], damaged: true };
  }
}

/** Throws if localStorage is unavailable. Unreadable data is copied to BACKUP_KEY first. */
export function loadExpenses() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  const result = parseStored(raw);
  if (result.damaged && raw !== null) window.localStorage.setItem(BACKUP_KEY, raw);
  return result;
}

/** Throws if localStorage is unavailable or full. */
export function saveExpenses(expenses: Expense[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, expenses }));
}
