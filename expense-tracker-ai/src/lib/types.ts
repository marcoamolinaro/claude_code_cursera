export const CATEGORIES = [
  "Food",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Calendar date as YYYY-MM-DD. Never a timestamp, so time zones can't shift it. */
export type ISODate = string;
/** Calendar month as YYYY-MM. */
export type MonthKey = string;

export interface Expense {
  id: string;
  date: ISODate;
  /** Integer cents, so sums never pick up floating point error. */
  amountCents: number;
  category: Category;
  description: string;
  /** Epoch ms. Breaks ties between expenses on the same date. */
  createdAt: number;
}

export type ExpenseInput = Pick<Expense, "date" | "amountCents" | "category" | "description">;

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.includes(value as Category);
}
