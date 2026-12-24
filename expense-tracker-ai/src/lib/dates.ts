import type { ISODate, MonthKey } from "./types";

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

export function toISODate(d: Date): ISODate {
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parses as local time. `new Date("2026-01-05")` would parse as UTC and can land on the 4th. */
export function parseISODate(iso: ISODate): Date {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isValidISODate(value: unknown): value is ISODate {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    toISODate(parseISODate(value)) === value
  );
}

export const today = (): ISODate => toISODate(new Date());

export function addDays(iso: ISODate, days: number): ISODate {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export const monthOf = (iso: ISODate): MonthKey => iso.slice(0, 7);
export const dayOf = (iso: ISODate): number => Number(iso.slice(8, 10));

export function shiftMonth(month: MonthKey, by: number): MonthKey {
  const d = parseISODate(`${month}-01`);
  d.setMonth(d.getMonth() + by);
  return monthOf(toISODate(d));
}

export function daysInMonth(month: MonthKey): number {
  const d = parseISODate(`${month}-01`);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}
