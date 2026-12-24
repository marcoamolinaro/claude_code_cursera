import { dayOf, daysInMonth, monthOf, shiftMonth } from "./dates";
import { CATEGORIES, type Category, type Expense, type ISODate, type MonthKey } from "./types";

export const sumCents = (expenses: Expense[]) =>
  expenses.reduce((total, e) => total + e.amountCents, 0);

export interface CategoryTotal {
  category: Category;
  cents: number;
  share: number;
}

export interface MonthReport {
  expenses: Expense[];
  totalCents: number;
  dailyAverageCents: number;
  /** Highest first. Categories with no spending are left out. */
  categories: CategoryTotal[];
  /** One entry per day of the month, index 0 is the 1st. */
  daily: number[];
  previous: { month: MonthKey; throughDay: number; partial: boolean; cents: number };
}

/**
 * While a month is in progress it is compared with the same days of the previous month;
 * comparing 5 days against a full month would always look like a saving.
 */
export function buildMonthReport(all: Expense[], month: MonthKey, today: ISODate): MonthReport {
  const expenses = all.filter((e) => monthOf(e.date) === month);
  const totalCents = sumCents(expenses);
  const inProgress = month === monthOf(today);
  const days = daysInMonth(month);

  const daily = new Array<number>(days).fill(0);
  const byCategory = new Map<Category, number>();
  for (const e of expenses) {
    daily[dayOf(e.date) - 1]! += e.amountCents;
    byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amountCents);
  }

  const prevMonth = shiftMonth(month, -1);
  const prevDays = daysInMonth(prevMonth);
  const throughDay = inProgress ? Math.min(dayOf(today), prevDays) : prevDays;

  return {
    expenses,
    totalCents,
    dailyAverageCents: Math.round(totalCents / (inProgress ? dayOf(today) : days)),
    categories: CATEGORIES.map((category) => {
      const cents = byCategory.get(category) ?? 0;
      return { category, cents, share: totalCents ? cents / totalCents : 0 };
    })
      .filter((c) => c.cents > 0)
      .sort((a, b) => b.cents - a.cents),
    daily,
    previous: {
      month: prevMonth,
      throughDay,
      partial: throughDay < prevDays,
      cents: sumCents(
        all.filter((e) => monthOf(e.date) === prevMonth && dayOf(e.date) <= throughDay),
      ),
    },
  };
}

export function monthlyTotals(all: Expense[], endMonth: MonthKey, count: number) {
  const totals = new Map<MonthKey, number>();
  for (const e of all) {
    const key = monthOf(e.date);
    totals.set(key, (totals.get(key) ?? 0) + e.amountCents);
  }
  return Array.from({ length: count }, (_, i) => {
    const month = shiftMonth(endMonth, i - count + 1);
    return { month, cents: totals.get(month) ?? 0 };
  });
}

/** Round axis ticks (1, 2 or 5 × 10ⁿ) from zero to at least `max`. */
export function niceTicks(max: number, target = 4): number[] {
  if (max <= 0) return [0];
  const rough = Math.max(max / target, 1); // never finer than a cent
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 5, 10].find((m) => m * magnitude >= rough) ?? 10) * magnitude;
  const count = Math.ceil(max / step);
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}
