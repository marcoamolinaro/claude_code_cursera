"use client";

import { useMemo, useState } from "react";
import { Download, Search, SearchX } from "lucide-react";
import { sumCents } from "@/lib/analytics";
import { downloadCSV } from "@/lib/csv";
import { monthOf, today } from "@/lib/dates";
import {
  DATE_PRESETS,
  EMPTY_FILTERS,
  filterExpenses,
  resolveRange,
  SORTS,
  sortExpenses,
  type DatePreset,
  type ExpenseFilters,
  type Sort,
} from "@/lib/filters";
import { formatCents, formatMonth, pluralize } from "@/lib/format";
import { CATEGORIES, type Category, type Expense, type MonthKey } from "@/lib/types";
import { CATEGORY_STYLE } from "./category";
import { ExpenseRow } from "./ExpenseRow";
import { useExpenses } from "./ExpensesProvider";
import { FirstRun } from "./states";
import { useUI } from "./UIProvider";

const PAGE_SIZE = 50;

function FilterBar({
  filters,
  sort,
  onChange,
  onSort,
}: {
  filters: ExpenseFilters;
  sort: Sort;
  onChange: (patch: Partial<ExpenseFilters>) => void;
  onSort: (sort: Sort) => void;
}) {
  const backwards = Boolean(filters.from && filters.to && filters.from > filters.to);

  const toggle = (category: Category) =>
    onChange({
      categories: filters.categories.includes(category)
        ? filters.categories.filter((c) => c !== category)
        : [...filters.categories, category],
    });

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap gap-3">
        <div className="relative basis-full md:flex-1 md:basis-0">
          <Search
            size={16}
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            aria-label="Search expenses"
            placeholder="Search description, category or amount"
            className="field !pl-9"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
          />
        </div>
        <select
          aria-label="Date range"
          className="field flex-1 basis-36 !appearance-auto md:max-w-44"
          value={filters.preset}
          onChange={(e) => onChange({ preset: e.target.value as DatePreset })}
        >
          {DATE_PRESETS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort by"
          className="field flex-1 basis-36 !appearance-auto md:max-w-44"
          value={sort}
          onChange={(e) => onSort(e.target.value as Sort)}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {filters.preset === "custom" && (
        <div>
          <div className="flex flex-wrap gap-3 sm:max-w-sm">
            {(["from", "to"] as const).map((key) => (
              <label key={key} className="flex-1 basis-36 text-sm font-medium">
                {key === "from" ? "From" : "To"}
                <input
                  type="date"
                  className="field mt-1.5 font-normal"
                  aria-invalid={backwards}
                  aria-describedby={backwards ? "range-error" : undefined}
                  value={filters[key]}
                  onChange={(e) => onChange({ [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          {backwards && (
            <p id="range-error" role="alert" className="mt-1.5 text-sm font-medium text-danger">
              The start date is after the end date.
            </p>
          )}
        </div>
      )}

      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={filters.categories.includes(category)}
            onClick={() => toggle(category)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-control/60 px-3 text-sm font-medium transition-colors hover:bg-paper aria-pressed:border-accent aria-pressed:bg-accent-soft sm:h-9"
          >
            <span
              aria-hidden
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: CATEGORY_STYLE[category].color }}
            />
            {category}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Splits an already date-sorted list into months, keeping its order. */
function groupByMonth(expenses: Expense[]) {
  const groups: { month: MonthKey; expenses: Expense[] }[] = [];
  for (const e of expenses) {
    const month = monthOf(e.date);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.expenses.push(e);
    else groups.push({ month, expenses: [e] });
  }
  return groups;
}

export function ExpensesView() {
  const { expenses } = useExpenses();
  const { notify } = useUI();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState<Sort>("newest");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const now = today();

  const results = useMemo(
    () => sortExpenses(filterExpenses(expenses, filters, now), sort),
    [expenses, filters, sort, now],
  );
  const byDate = sort === "newest" || sort === "oldest";
  // Subtotals come from every match, not just the rows currently shown.
  const subtotals = useMemo(
    () => new Map(groupByMonth(byDate ? results : []).map((g) => [g.month, sumCents(g.expenses)])),
    [results, byDate],
  );

  const { from, to } = resolveRange(filters, now);
  const filtered = Boolean(filters.query.trim() || filters.categories.length || from || to);
  const visible = results.slice(0, limit);

  function change(patch: Partial<ExpenseFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setLimit(PAGE_SIZE);
  }

  function exportCSV() {
    downloadCSV(results, `expenses-${now}.csv`);
    notify(`Exported ${pluralize(results.length, "expense")}`);
  }

  const list = (rows: Expense[]) => (
    <ul className="divide-y divide-line">
      {rows.map((e) => (
        <ExpenseRow key={e.id} expense={e} />
      ))}
    </ul>
  );

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Expenses</h1>
        {expenses.length > 0 && (
          <button
            type="button"
            className="btn-secondary"
            onClick={exportCSV}
            disabled={!results.length}
          >
            <Download size={16} aria-hidden />
            Export CSV
          </button>
        )}
      </div>

      {!expenses.length ? (
        <FirstRun />
      ) : (
        <>
          <FilterBar filters={filters} sort={sort} onChange={change} onSort={setSort} />

          <div className="my-4 flex min-h-9 items-center justify-between gap-4 px-1 text-sm">
            <p role="status">
              <span className="font-semibold">{formatCents(sumCents(results))}</span>
              <span className="text-muted">
                {" "}
                across {pluralize(results.length, "expense")}
                {filtered && ` of ${expenses.length}`}
              </span>
            </p>
            {filtered && results.length > 0 && (
              <button
                type="button"
                className="min-h-9 shrink-0 font-semibold text-accent underline-offset-4 hover:underline"
                onClick={() => change(EMPTY_FILTERS)}
              >
                Clear filters
              </button>
            )}
          </div>

          {!results.length ? (
            <div className="card flex flex-col items-center px-6 py-14 text-center">
              <SearchX size={28} className="text-muted" aria-hidden />
              <h2 className="mt-4 text-lg font-semibold">No matching expenses</h2>
              <p className="mt-1 text-muted">Try a different search, date range or category.</p>
              <button
                type="button"
                className="btn-secondary mt-5"
                onClick={() => change(EMPTY_FILTERS)}
              >
                Clear filters
              </button>
            </div>
          ) : byDate ? (
            <div className="space-y-6">
              {groupByMonth(visible).map((group) => (
                <section key={group.month}>
                  <div className="mb-2 flex items-baseline justify-between px-1">
                    <h2 className="font-semibold">{formatMonth(group.month)}</h2>
                    <span className="text-sm tabular-nums text-muted">
                      {formatCents(subtotals.get(group.month) ?? 0)}
                    </span>
                  </div>
                  <div className="card">{list(group.expenses)}</div>
                </section>
              ))}
            </div>
          ) : (
            <div className="card">{list(visible)}</div>
          )}

          {results.length > limit && (
            <div className="mt-6 text-center">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setLimit(limit + PAGE_SIZE)}
              >
                Show {Math.min(PAGE_SIZE, results.length - limit)} more
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
