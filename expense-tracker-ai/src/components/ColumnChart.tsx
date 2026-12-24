"use client";

import { useState } from "react";
import { niceTicks } from "@/lib/analytics";
import { formatAxis, formatCents } from "@/lib/format";

export interface Column {
  key: string;
  /** Text under the axis. Omit to leave the slot unlabeled. */
  tick?: string;
  /** Full name for the tooltip and the table. */
  label: string;
  cents: number;
}

interface ColumnChartProps {
  title: string;
  /** Heading for the label column of the screen reader table. */
  unit: string;
  columns: Column[];
  /** Emphasized column. The others step back to a lighter tint, and it shows its value. */
  selectedKey?: string;
  onSelect?: (key: string) => void;
  /** Grow on wide screens, to fill a card next to taller content. */
  tall?: boolean;
}

/**
 * Single-series columns. Hover or use the arrow keys to read values; Enter or click selects
 * when `onSelect` is set. A visually hidden table carries the same numbers.
 */
export function ColumnChart({
  title,
  unit,
  columns,
  selectedKey,
  onSelect,
  tall,
}: ColumnChartProps) {
  const [active, setActive] = useState<number | null>(null);

  const ticks = niceTicks(Math.max(...columns.map((c) => c.cents)));
  const axisMax = ticks[ticks.length - 1] || 1;
  const height = (cents: number) => `${(cents / axisMax) * 100}%`;
  const activeColumn = active === null ? undefined : columns[active];

  function onKeyDown(event: React.KeyboardEvent) {
    const last = columns.length - 1;
    const from = active ?? columns.findIndex((c) => c.key === selectedKey);
    const next = {
      ArrowRight: Math.min(from + 1, last),
      ArrowLeft: from < 0 ? last : Math.max(from - 1, 0),
      Home: 0,
      End: last,
    }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      setActive(next);
    } else if ((event.key === "Enter" || event.key === " ") && activeColumn && onSelect) {
      event.preventDefault();
      onSelect(activeColumn.key);
    } else if (event.key === "Escape") {
      setActive(null);
    }
  }

  return (
    <div className={`relative ${tall ? "[--plot:12rem] lg:[--plot:17rem]" : "[--plot:12rem]"}`}>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${title} chart. Use the arrow keys to read each value.`}
        className="flex rounded-md pt-7"
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        onPointerLeave={(e) => {
          // A finger lifting also "leaves"; keep the value up until the user taps elsewhere.
          if (e.pointerType === "mouse") setActive(null);
        }}
      >
        <div
          aria-hidden
          className="relative mr-3 h-[--plot] w-11 shrink-0 text-xs tabular-nums text-muted"
        >
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 translate-y-1/2 leading-none"
              style={{ bottom: height(t) }}
            >
              {formatAxis(t, axisMax)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          <div aria-hidden className="absolute inset-x-0 top-0 h-[--plot]">
            {ticks.map((t) => (
              <div
                key={t}
                className={`absolute inset-x-0 border-t ${t === 0 ? "border-control/60" : "border-line"}`}
                style={{ bottom: height(t) }}
              />
            ))}
          </div>

          <div aria-hidden className="relative flex">
            {columns.map((c, i) => {
              const emphasized = selectedKey === undefined || c.key === selectedKey;
              return (
                <div
                  key={c.key}
                  data-column={c.key}
                  className={`min-w-0 flex-1 ${onSelect ? "cursor-pointer" : ""}`}
                  onPointerEnter={() => setActive(i)}
                  onPointerDown={() => setActive(i)}
                  onClick={() => onSelect?.(c.key)}
                >
                  <div className="relative flex h-[--plot] items-end justify-center px-px">
                    <div
                      className={`w-full max-w-6 rounded-t transition-[height,filter] duration-200 ${
                        emphasized ? "bg-accent" : "bg-accent-tint"
                      } ${active === i ? "brightness-90" : ""}`}
                      style={{ height: height(c.cents), minHeight: c.cents ? 2 : 0 }}
                    />
                    {c.key === selectedKey && c.cents > 0 && (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap bg-surface px-1 text-xs font-semibold"
                        style={{ bottom: `calc(${height(c.cents)} + 4px)` }}
                      >
                        {formatCents(c.cents)}
                      </span>
                    )}
                  </div>
                  <div
                    className={`flex h-7 items-end justify-center whitespace-nowrap text-xs ${
                      c.key === selectedKey ? "font-semibold text-ink" : "text-muted"
                    }`}
                  >
                    {c.tick}
                  </div>
                </div>
              );
            })}
          </div>

          <div role="status">
            {activeColumn && active !== null && (
              <div
                className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-white shadow-lg"
                style={{
                  left: `${((active + 0.5) / columns.length) * 100}%`,
                  bottom: `calc(${activeColumn.cents / axisMax} * var(--plot) + 2.25rem)`,
                  // Slides from left- to right-aligned so it never leaves the chart.
                  transform: `translateX(-${((active + 0.5) / columns.length) * 100}%)`,
                }}
              >
                <p className="text-sm font-semibold">{formatCents(activeColumn.cents)}</p>
                <p className="text-xs text-white/75">{activeColumn.label}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wrapped because a table ignores the 1px height that hides it, and would stretch the page. */}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{unit}</th>
              <th scope="col">Spent</th>
            </tr>
          </thead>
          <tbody>
            {columns.map((c) => (
              <tr key={c.key}>
                <th scope="row">{c.label}</th>
                <td>{formatCents(c.cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
