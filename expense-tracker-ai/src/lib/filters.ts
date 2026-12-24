import { addDays, monthOf, shiftMonth, daysInMonth } from "./dates";
import type { Category, Expense, ISODate } from "./types";

export const DATE_PRESETS = [
  { value: "all", label: "All time" },
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "last-30", label: "Last 30 days" },
  { value: "last-90", label: "Last 90 days" },
  { value: "this-year", label: "This year" },
  { value: "custom", label: "Custom range" },
] as const;

export type DatePreset = (typeof DATE_PRESETS)[number]["value"];

export const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "highest", label: "Highest amount" },
  { value: "lowest", label: "Lowest amount" },
] as const;

export type Sort = (typeof SORTS)[number]["value"];

export interface ExpenseFilters {
  query: string;
  preset: DatePreset;
  /** Used only when preset is "custom". Empty means open-ended. */
  from: string;
  to: string;
  /** Empty means every category. */
  categories: Category[];
}

export const EMPTY_FILTERS: ExpenseFilters = {
  query: "",
  preset: "all",
  from: "",
  to: "",
  categories: [],
};

export function resolveRange(f: ExpenseFilters, today: ISODate): { from: string; to: string } {
  const month = monthOf(today);
  switch (f.preset) {
    case "all":
      return { from: "", to: "" };
    case "this-month":
      return { from: `${month}-01`, to: today };
    case "last-month": {
      const last = shiftMonth(month, -1);
      return { from: `${last}-01`, to: `${last}-${daysInMonth(last)}` };
    }
    case "last-30":
      return { from: addDays(today, -29), to: today };
    case "last-90":
      return { from: addDays(today, -89), to: today };
    case "this-year":
      return { from: `${today.slice(0, 4)}-01-01`, to: today };
    case "custom":
      return { from: f.from, to: f.to };
  }
}

export function filterExpenses(expenses: Expense[], f: ExpenseFilters, today: ISODate): Expense[] {
  const { from, to } = resolveRange(f, today);
  const terms = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  return expenses.filter((e) => {
    if (from && e.date < from) return false;
    if (to && e.date > to) return false;
    if (f.categories.length && !f.categories.includes(e.category)) return false;
    if (!terms.length) return true;
    const haystack =
      `${e.description} ${e.category} ${(e.amountCents / 100).toFixed(2)}`.toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}

const newestFirst = (a: Expense, b: Expense) =>
  b.date.localeCompare(a.date) || b.createdAt - a.createdAt;

const COMPARATORS: Record<Sort, (a: Expense, b: Expense) => number> = {
  newest: newestFirst,
  oldest: (a, b) => newestFirst(b, a),
  highest: (a, b) => b.amountCents - a.amountCents || newestFirst(a, b),
  lowest: (a, b) => a.amountCents - b.amountCents || newestFirst(a, b),
};

export const sortExpenses = (expenses: Expense[], sort: Sort) =>
  [...expenses].sort(COMPARATORS[sort]);
