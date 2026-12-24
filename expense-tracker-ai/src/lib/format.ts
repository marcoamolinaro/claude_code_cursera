import { parseISODate, today } from "./dates";
import type { ISODate, MonthKey } from "./types";

/** Change these two values to use another currency or number format. */
export const LOCALE = "en-US";
export const CURRENCY = "USD";

const currency = new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY });
const currencyWhole = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const currencyCompact = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  notation: "compact",
  maximumFractionDigits: 1,
});

export const CURRENCY_SYMBOL =
  currency.formatToParts(0).find((p) => p.type === "currency")?.value ?? CURRENCY;

export const formatCents = (cents: number) => currency.format(cents / 100);

/** One style per axis: compact only once the axis reaches 10,000. */
export const formatAxis = (cents: number, axisMax: number) =>
  (axisMax >= 1_000_000 ? currencyCompact : currencyWhole).format(cents / 100);

const dateFormat = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat(LOCALE, options);
  return (iso: ISODate) => formatter.format(parseISODate(iso));
};

export const formatDate = dateFormat({ month: "short", day: "numeric", year: "numeric" });
const monthDay = dateFormat({ month: "short", day: "numeric" });
/** Leaves out the year when it is the current one. */
export const formatDateShort = (iso: ISODate) =>
  (iso.slice(0, 4) === today().slice(0, 4) ? monthDay : formatDate)(iso);
export const formatDay = dateFormat({ weekday: "short", month: "short", day: "numeric" });
const monthLong = dateFormat({ month: "long", year: "numeric" });
const monthShort = dateFormat({ month: "short" });

export const formatMonth = (month: MonthKey) => monthLong(`${month}-01`);
export const formatMonthShort = (month: MonthKey) => monthShort(`${month}-01`);

export const pluralize = (n: number, noun: string) =>
  `${n.toLocaleString(LOCALE)} ${noun}${n === 1 ? "" : "s"}`;
