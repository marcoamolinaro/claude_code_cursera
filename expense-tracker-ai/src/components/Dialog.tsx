"use client";

import { useEffect, useRef } from "react";

interface DialogProps {
  labelledBy: string;
  describedBy?: string;
  role?: "dialog" | "alertdialog";
  className?: string;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Native modal dialog: the browser traps focus and handles Escape. Mount it to open it.
 * Mark the element that should get focus with `data-autofocus`.
 */
export function Dialog({
  labelledBy,
  describedBy,
  role,
  className = "",
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    opener.current ??= document.activeElement;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      if (opener.current instanceof HTMLElement) opener.current.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      role={role}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClose={onClose}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] animate-rise overflow-y-auto rounded-2xl bg-surface p-0 text-ink shadow-xl ${className}`}
    >
      {children}
    </dialog>
  );
}
