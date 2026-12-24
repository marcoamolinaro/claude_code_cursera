"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, TrendingDown, TrendingUp } from "lucide-react";
import { buildMonthReport, monthlyTotals, sumCents, type MonthReport } from "@/lib/analytics";
import { monthOf, shiftMonth, today } from "@/lib/dates";
import { sortExpenses } from "@/lib/filters";
import {
  formatCents,
  formatDate,
  formatDay,
  formatMonth,
  formatMonthShort,
  pluralize,
} from "@/lib/format";
import type { MonthKey } from "@/lib/types";
import { CATEGORY_STYLE } from "./category";
import { ColumnChart } from "./ColumnChart";
import { ExpenseRow } from "./ExpenseRow";
import { useExpenses } from "./ExpensesProvider";
import { FirstRun } from "./states";

const TREND_MONTHS = 6;
const RECENT_COUNT = 5;

const percent = (share: number) =>
  share > 0 && share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`;

function StatCard({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-4 sm:p-5">
      <dt className="text-sm font-medium text-muted">{label}</dt>
      <dd className="mt-2 truncate text-xl font-semibold tracking-tight sm:text-2xl" title={value}>
        {value}
      </dd>
      <dd className="mt-1.5 text-sm text-muted">{children}</dd>
    </div>
  );
}

function Comparison({ report }: { report: MonthReport }) {
  const { month, throughDay, partial, cents } = report.previous;
  const name = formatMonthShort(month);
  const period = !partial ? name : throughDay === 1 ? `${name} 1` : `${name} 1–${throughDay}`;
  if (cents === 0) return <>Nothing spent in {period}</>;

  const change = (report.totalCents - cents) / cents;
  if (Math.abs(change) < 0.005) return <>Same as {period}</>;
  const up = change > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <>
      <span className={`font-semibold ${up ? "text-caution" : "text-accent"}`}>
        <Icon size={15} className="mr-1 inline align-[-2px]" aria-hidden />
        {percent(Math.abs(change))} {up ? "more" : "less"}
      </span>{" "}
      than {period}
    </>
  );
}

function CategoryBreakdown({ report }: { report: MonthReport }) {
  const largest = report.categories[0]?.cents ?? 1;
  return (
    <ul className="mt-5 space-y-4">
      {report.categories.map(({ category, cents, share }) => (
        <li key={category}>
          <div className="flex items-baseline gap-2 text-sm">
            <span className="font-medium">{category}</span>
            <span className="text-muted">{percent(share)}</span>
            <span className="ml-auto font-semibold tabular-nums">{formatCents(cents)}</span>
          </div>
          <div
            aria-hidden
            className="mt-1.5 h-2.5 rounded-r"
            style={{
              width: `${(cents / largest) * 100}%`,
              minWidth: 3,
              backgroundColor: CATEGORY_STYLE[category].color,
            }}
          />
        </li>
      ))}
    </ul>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex h-48 items-center justify-center text-center text-sm text-muted">
      {children}
    </p>
  );
}

export function Dashboard() {
  const { expenses } = useExpenses();
  const now = today();
  const currentMonth = monthOf(now);
  const [month, setMonth] = useState<MonthKey>(currentMonth);

  const report = useMemo(() => buildMonthReport(expenses, month, now), [expenses, month, now]);
  const trend = useMemo(() => {
    // The window ends at the current month until the user steps back past its start,
    // so clicking a column doesn't slide the chart out from under the pointer.
    const windowStart = shiftMonth(currentMonth, 1 - TREND_MONTHS);
    return monthlyTotals(expenses, month >= windowStart ? currentMonth : month, TREND_MONTHS);
  }, [expenses, month, currentMonth]);
  const recent = useMemo(
    () => sortExpenses(report.expenses, "newest").slice(0, RECENT_COUNT),
    [report],
  );
  const firstDate = useMemo(
    () => expenses.reduce((min, e) => (e.date < min ? e.date : min), now),
    [expenses, now],
  );

  if (!expenses.length) {
    return (
      <>
        <h1 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Dashboard</h1>
        <FirstRun />
      </>
    );
  }

  const top = report.categories[0];
  const monthName = formatMonth(month);
  const nothing = `No expenses in ${monthName}`;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Dashboard</h1>
        <div role="group" aria-label="Month" className="card flex items-center">
          <button
            type="button"
            className="icon-btn"
            aria-label="Previous month"
            disabled={month <= monthOf(firstDate)}
            onClick={() => setMonth(shiftMonth(month, -1))}
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          <span aria-live="polite" className="w-36 text-center text-sm font-semibold">
            {monthName}
          </span>
          <button
            type="button"
            className="icon-btn"
            aria-label="Next month"
            disabled={month >= currentMonth}
            onClick={() => setMonth(shiftMonth(month, 1))}
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label={`Spent in ${formatMonthShort(month)}`}
          value={formatCents(report.totalCents)}
        >
          <Comparison report={report} />
        </StatCard>
        <StatCard label="Daily average" value={formatCents(report.dailyAverageCents)}>
          {pluralize(report.expenses.length, "expense")} in {formatMonthShort(month)}
        </StatCard>
        <StatCard label="Top category" value={top?.category ?? "None"}>
          {top ? `${formatCents(top.cents)}, ${percent(top.share)} of the month` : nothing}
        </StatCard>
        <StatCard label="Total spending" value={formatCents(sumCents(expenses))}>
          {pluralize(expenses.length, "expense")} since {formatDate(firstDate)}
        </StatCard>
      </dl>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <section className="card p-4 sm:p-5 lg:col-span-3">
          <h2 className="font-semibold">Monthly spending</h2>
          <p className="text-sm text-muted">Select a month to see its details</p>
          <ColumnChart
            title="Monthly spending"
            unit="Month"
            selectedKey={month}
            onSelect={setMonth}
            tall
            columns={trend.map(({ month: key, cents }) => ({
              key,
              tick: formatMonthShort(key),
              label: formatMonth(key),
              cents,
            }))}
          />
        </section>

        <section className="card p-4 sm:p-5 lg:col-span-2">
          <h2 className="font-semibold">By category</h2>
          <p className="text-sm text-muted">{monthName}</p>
          {top ? <CategoryBreakdown report={report} /> : <EmptyNote>{nothing}</EmptyNote>}
        </section>

        <section className="card p-4 sm:p-5 lg:col-span-5">
          <h2 className="font-semibold">Daily spending</h2>
          <p className="text-sm text-muted">{monthName}</p>
          {top ? (
            <ColumnChart
              title={`Daily spending, ${monthName}`}
              unit="Day"
              columns={report.daily.map((cents, i) => {
                const date = `${month}-${String(i + 1).padStart(2, "0")}`;
                return {
                  key: date,
                  tick: i % 7 === 0 ? String(i + 1) : undefined,
                  label: formatDay(date),
                  cents,
                };
              })}
            />
          ) : (
            <EmptyNote>{nothing}</EmptyNote>
          )}
        </section>
      </div>

      <section className="card mt-4">
        <div className="flex items-center justify-between px-4 pt-4 sm:px-5">
          <h2 className="font-semibold">Latest in {monthName}</h2>
          <Link
            href="/expenses"
            className="py-1 text-sm font-semibold text-accent underline-offset-4 hover:underline"
          >
            All expenses
          </Link>
        </div>
        {recent.length ? (
          <ul className="mt-2 divide-y divide-line">
            {recent.map((e) => (
              <ExpenseRow key={e.id} expense={e} />
            ))}
          </ul>
        ) : (
          <EmptyNote>{nothing}</EmptyNote>
        )}
      </section>
    </>
  );
}
