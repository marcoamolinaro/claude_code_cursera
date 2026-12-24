import { daysInMonth, monthOf, shiftMonth } from "./dates";
import type { Category, Expense, ISODate } from "./types";

const PREFIX = "sample-";
export const isSample = (e: Expense) => e.id.startsWith(PREFIX);

/** [day of month, base amount in cents, category, description, changes month to month] */
const TEMPLATE: [number, number, Category, string, boolean][] = [
  [1, 5999, "Bills", "Home internet", false],
  [2, 8432, "Food", "Weekly groceries", true],
  [3, 1450, "Transportation", "Train tickets", true],
  [5, 1599, "Entertainment", "Streaming subscription", false],
  [7, 3275, "Food", "Dinner with friends", true],
  [9, 9140, "Food", "Weekly groceries", true],
  [11, 4680, "Transportation", "Gas", true],
  [12, 7215, "Bills", "Electricity", true],
  [14, 6450, "Shopping", "Running shoes", true],
  [16, 7890, "Food", "Weekly groceries", true],
  [18, 2800, "Entertainment", "Concert ticket", true],
  [20, 3500, "Other", "Haircut", false],
  [22, 4200, "Bills", "Phone plan", false],
  [23, 8765, "Food", "Weekly groceries", true],
  [25, 4120, "Shopping", "Household supplies", true],
  [27, 2150, "Transportation", "Taxi home", true],
  [28, 2400, "Other", "Birthday gift", true],
];

const MONTH_FACTORS = [0.94, 1.12, 0.88, 1.05, 1.21, 0.97];

/** Six months of made-up expenses ending today. */
export function sampleExpenses(today: ISODate): Expense[] {
  const current = monthOf(today);
  return MONTH_FACTORS.flatMap((factor, m) => {
    const month = shiftMonth(current, m - MONTH_FACTORS.length + 1);
    return TEMPLATE.map(([day, base, category, description, varies], i): Expense => {
      const wobble = 1 + (((i * 7 + m * 5) % 11) - 5) / 40;
      const date = `${month}-${String(Math.min(day, daysInMonth(month))).padStart(2, "0")}`;
      return {
        id: `${PREFIX}${month}-${i}`,
        date,
        amountCents: varies ? Math.round(base * factor * wobble) : base,
        category,
        description,
        createdAt: i,
      };
    }).filter((e) => e.date <= today);
  });
}
