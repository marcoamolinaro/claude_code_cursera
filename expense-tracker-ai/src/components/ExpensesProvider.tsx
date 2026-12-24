"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { today } from "@/lib/dates";
import { isSample, sampleExpenses } from "@/lib/sample";
import { loadExpenses, parseStored, saveExpenses, STORAGE_KEY } from "@/lib/storage";
import type { Expense, ExpenseInput } from "@/lib/types";

type Status = "loading" | "ready" | "unavailable";

interface ExpensesContextValue {
  status: Status;
  expenses: Expense[];
  /** True when some stored data couldn't be read and was backed up. */
  damaged: boolean;
  hasSamples: boolean;
  /** Every change returns false if it could not be saved; state is then left as it was. */
  addExpense: (input: ExpenseInput) => boolean;
  updateExpense: (id: string, input: ExpenseInput) => boolean;
  deleteExpense: (id: string) => boolean;
  addSamples: () => boolean;
  removeSamples: () => boolean;
  reload: () => void;
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

// crypto.randomUUID is missing on plain http, e.g. when testing from a phone on the LAN.
const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function ExpensesProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [damaged, setDamaged] = useState(false);
  const latest = useRef<Expense[]>([]);

  const show = useCallback((next: Expense[]) => {
    latest.current = next;
    setExpenses(next);
  }, []);

  const reload = useCallback(() => {
    try {
      const result = loadExpenses();
      show(result.expenses);
      setDamaged(result.damaged);
      setStatus("ready");
    } catch (error) {
      console.error("Could not read localStorage", error);
      setStatus("unavailable");
    }
  }, [show]);

  useEffect(reload, [reload]);

  // Keep other open tabs in step, so one can't overwrite the other's changes.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null)
        show(parseStored(event.newValue).expenses);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [show]);

  const value = useMemo<ExpensesContextValue>(() => {
    const commit = (change: (current: Expense[]) => Expense[]) => {
      const next = change(latest.current);
      try {
        saveExpenses(next);
      } catch (error) {
        console.error("Could not write to localStorage", error);
        return false;
      }
      show(next);
      return true;
    };

    return {
      status,
      expenses,
      damaged,
      hasSamples: expenses.some(isSample),
      reload,
      addExpense: (input) =>
        commit((all) => [...all, { ...input, id: createId(), createdAt: Date.now() }]),
      updateExpense: (id, input) =>
        commit((all) =>
          all.map((e) =>
            e.id === id
              ? // An edited sample becomes the user's own, so removing samples keeps it.
                { ...e, ...input, id: isSample(e) ? createId() : e.id }
              : e,
          ),
        ),
      deleteExpense: (id) => commit((all) => all.filter((e) => e.id !== id)),
      addSamples: () =>
        commit((all) => [...all.filter((e) => !isSample(e)), ...sampleExpenses(today())]),
      removeSamples: () => commit((all) => all.filter((e) => !isSample(e))),
    };
  }, [status, expenses, damaged, reload, show]);

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses() {
  const context = useContext(ExpensesContext);
  if (!context) throw new Error("useExpenses must be used inside ExpensesProvider");
  return context;
}
