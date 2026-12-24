"use client";

import { Pencil, Trash2 } from "lucide-react";
import { formatCents, formatDateShort } from "@/lib/format";
import type { Expense } from "@/lib/types";
import { CategoryIcon } from "./category";
import { useUI } from "./UIProvider";

export function ExpenseRow({ expense }: { expense: Expense }) {
  const { openEdit, openDelete } = useUI();
  const name = `${expense.description}, ${formatCents(expense.amountCents)}`;
  return (
    <li className="flex items-center gap-3 px-4 py-3 sm:px-5">
      <div className="hidden sm:block">
        <CategoryIcon category={expense.category} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium" title={expense.description}>
          {expense.description}
        </p>
        <p className="text-sm text-muted">
          {formatDateShort(expense.date)} · {expense.category}
        </p>
      </div>
      <p className="font-semibold tabular-nums">{formatCents(expense.amountCents)}</p>
      <div className="-mr-2 flex sm:ml-2">
        <button
          type="button"
          className="icon-btn !w-9 sm:!w-10"
          aria-label={`Edit ${name}`}
          onClick={() => openEdit(expense)}
        >
          <Pencil size={16} aria-hidden />
        </button>
        <button
          type="button"
          className="icon-btn !w-9 hover:!bg-danger-soft hover:!text-danger sm:!w-10"
          aria-label={`Delete ${name}`}
          onClick={() => openDelete(expense)}
        >
          <Trash2 size={16} aria-hidden />
        </button>
      </div>
    </li>
  );
}
