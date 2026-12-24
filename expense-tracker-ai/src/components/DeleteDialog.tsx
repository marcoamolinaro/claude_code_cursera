"use client";

import { formatCents, formatDate } from "@/lib/format";
import type { Expense } from "@/lib/types";
import { Dialog } from "./Dialog";
import { useExpenses } from "./ExpensesProvider";
import { SAVE_FAILED, useUI } from "./UIProvider";

export function DeleteDialog({ expense, onClose }: { expense: Expense; onClose: () => void }) {
  const { deleteExpense } = useExpenses();
  const { notify } = useUI();

  function confirm() {
    if (deleteExpense(expense.id)) notify("Expense deleted");
    else notify(SAVE_FAILED, "error");
    onClose();
  }

  return (
    <Dialog
      role="alertdialog"
      labelledBy="delete-title"
      describedBy="delete-description"
      className="max-w-sm"
      onClose={onClose}
    >
      <div className="p-6">
        <h2 id="delete-title" className="text-lg font-semibold">
          Delete this expense?
        </h2>
        <p id="delete-description" className="mt-2 text-sm text-muted [overflow-wrap:anywhere]">
          <span className="font-medium text-ink">{expense.description}</span>,{" "}
          {formatCents(expense.amountCents)} on {formatDate(expense.date)}. You can&apos;t undo
          this.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" data-autofocus className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-danger" onClick={confirm}>
            Delete expense
          </button>
        </div>
      </div>
    </Dialog>
  );
}
