"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumn, Plus, ReceiptText, TriangleAlert } from "lucide-react";
import { BACKUP_KEY } from "@/lib/storage";
import { useExpenses } from "./ExpensesProvider";
import { PageSkeleton } from "./states";
import { SAVE_FAILED, useUI } from "./UIProvider";

const NAV = [
  { href: "/", label: "Dashboard", Icon: ChartNoAxesColumn },
  { href: "/expenses", label: "Expenses", Icon: ReceiptText },
];

function Notices() {
  const { damaged, hasSamples, removeSamples } = useExpenses();
  const { notify } = useUI();
  return (
    <>
      {damaged && (
        <div role="alert" className="mb-6 flex gap-3 rounded-lg bg-danger-soft p-4 text-sm">
          <TriangleAlert size={18} className="shrink-0 text-danger" aria-hidden />
          <p>
            Some saved expenses couldn&apos;t be read and aren&apos;t shown. A copy of the original
            data is in this browser&apos;s local storage under{" "}
            <code className="break-all">{BACKUP_KEY}</code>.
          </p>
        </div>
      )}
      {hasSamples && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 rounded-lg bg-accent-soft px-4 py-1.5 text-sm">
          <p className="py-1">You&apos;re looking at sample data.</p>
          <button
            type="button"
            className="min-h-9 font-semibold text-accent underline-offset-4 hover:underline"
            onClick={() =>
              removeSamples() ? notify("Sample data removed") : notify(SAVE_FAILED, "error")
            }
          >
            Remove sample data
          </button>
        </div>
      )}
    </>
  );
}

function StorageUnavailable() {
  const { reload } = useExpenses();
  return (
    <div role="alert" className="card mx-auto mt-12 max-w-md p-8 text-center">
      <h1 className="text-xl font-semibold">Can&apos;t reach your saved expenses</h1>
      <p className="mt-2 text-muted">
        This app keeps expenses in your browser, and the browser is blocking that. Allow site data
        for this page, then try again.
      </p>
      <button type="button" className="btn-primary mt-6" onClick={reload}>
        Try again
      </button>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { status } = useExpenses();
  const { openAdd } = useUI();
  const ready = status === "ready";

  return (
    <div className="min-h-dvh pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-surface px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-8 px-4 sm:px-6 md:h-16">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
              <rect width="32" height="32" rx="8" fill="#0f6b57" />
              <path
                d="M9 23v-6M16 23V9M23 23v-9"
                stroke="#fff"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
            Tally
          </Link>
          <nav aria-label="Main" className="hidden h-full gap-6 md:flex">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex items-center border-b-2 border-transparent pt-0.5 text-sm font-medium text-muted transition-colors hover:text-ink aria-[current=page]:border-accent aria-[current=page]:text-ink"
              >
                {label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            className="btn-primary ml-auto !hidden md:!inline-flex"
            onClick={openAdd}
            disabled={!ready}
          >
            <Plus size={18} aria-hidden />
            Add expense
          </button>
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-6xl px-4 pt-6 outline-none sm:px-6 md:pt-8"
      >
        {status === "loading" && <PageSkeleton />}
        {status === "unavailable" && <StorageUnavailable />}
        {ready && (
          <>
            <Notices />
            {children}
          </>
        )}
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 items-center border-t border-line bg-surface px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map(({ href, label, Icon }, i) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted aria-[current=page]:text-accent ${
              i === 0 ? "order-1" : "order-3"
            }`}
          >
            <Icon size={20} aria-hidden />
            {label}
          </Link>
        ))}
        <button
          type="button"
          aria-label="Add expense"
          className="order-2 mx-auto flex h-12 w-16 items-center justify-center rounded-xl bg-accent text-white transition-colors active:bg-accent-strong disabled:opacity-50"
          onClick={openAdd}
          disabled={!ready}
        >
          <Plus size={24} aria-hidden />
        </button>
      </nav>
    </div>
  );
}
