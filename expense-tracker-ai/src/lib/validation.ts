import { isValidISODate } from "./dates";
import { formatCents } from "./format";
import { isCategory, type ExpenseInput, type ISODate } from "./types";

export const MAX_DESCRIPTION = 100;
export const MAX_AMOUNT_CENTS = 100_000_000;

export interface ExpenseFormValues {
  amount: string;
  description: string;
  category: string;
  date: string;
}

export type ExpenseFormErrors = Partial<Record<keyof ExpenseFormValues, string>>;

/** Accepts "12", "12.5", "12,50", "1,234.56". Returns null for anything else. */
export function parseAmount(raw: string): number | null {
  let text = raw.trim();
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(text)) text = text.replace(/,/g, "");
  const match = /^(\d*)(?:[.,](\d{1,2}))?$/.exec(text);
  if (!match || !(match[1] || match[2])) return null;
  return Number(match[1] || 0) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

export function validateExpense(
  values: ExpenseFormValues,
  today: ISODate,
): { errors: ExpenseFormErrors; data: ExpenseInput | null } {
  const errors: ExpenseFormErrors = {};

  const amountCents = parseAmount(values.amount);
  if (!values.amount.trim()) errors.amount = "Enter an amount.";
  else if (amountCents === null)
    errors.amount = "Enter a number with up to 2 decimals, like 12.50.";
  else if (amountCents === 0) errors.amount = "Enter an amount above zero.";
  else if (amountCents > MAX_AMOUNT_CENTS)
    errors.amount = `Enter ${formatCents(MAX_AMOUNT_CENTS)} or less.`;

  const description = values.description.trim().replace(/\s+/g, " ");
  if (!description) errors.description = "Enter a description.";
  else if (description.length > MAX_DESCRIPTION)
    errors.description = `Use ${MAX_DESCRIPTION} characters or fewer.`;

  if (!isCategory(values.category)) errors.category = "Choose a category.";

  if (!values.date) errors.date = "Enter a complete date.";
  else if (!isValidISODate(values.date) || values.date < "1970-01-01")
    errors.date = "Enter a valid date.";
  else if (values.date > today) errors.date = "The date can't be in the future.";

  if (Object.keys(errors).length || amountCents === null || !isCategory(values.category)) {
    return { errors, data: null };
  }
  return {
    errors,
    data: { amountCents, description, category: values.category, date: values.date },
  };
}
