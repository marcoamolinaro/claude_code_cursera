import type { Expense } from "./types";

function cell(value: string): string {
  // A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCSV(expenses: Expense[]): string {
  const rows = expenses.map((e) =>
    [e.date, (e.amountCents / 100).toFixed(2), e.category, cell(e.description)].join(","),
  );
  return ["Date,Amount,Category,Description", ...rows].join("\r\n") + "\r\n";
}

export function downloadCSV(expenses: Expense[], filename: string) {
  // The BOM makes Excel read the file as UTF-8, so accents survive.
  const blob = new Blob(["\uFEFF", toCSV(expenses)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
