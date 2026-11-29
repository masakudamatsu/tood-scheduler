"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { Modal } from "./Modal";

/**
 * A question that pops up over a popup, such as "Delete this task?": a box
 * near the top, with a safe button (focused first) and a red one. Escape or a
 * tap outside closes only the question, like the safe button.
 *
 * With `slowAction`, the red button ignores taps for a moment after the
 * question opens, so a quick second tap that opened it can't land on it
 * (docs/adrs/0038).
 */
export function Question({
  title,
  text,
  keepLabel,
  actionLabel,
  onKeep,
  onAction,
  slowAction,
}: {
  title: string;
  text: ReactNode;
  keepLabel: string;
  actionLabel: string;
  onKeep: () => void;
  onAction: () => void;
  slowAction?: boolean;
}) {
  const id = useId();
  const [ready, setReady] = useState(!slowAction);
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(timer);
  }, [ready]);

  return (
    <Modal
      role="alertdialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClose={onKeep}
      className="mx-auto mt-[15vh] w-[calc(100%-2rem)] max-w-sm rounded-2xl p-4"
    >
      <h2 id={`${id}-title`} className="text-base font-medium">
        {title}
      </h2>
      <p id={`${id}-text`} className="mt-1 text-sm text-stone-600">
        {text}
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          autoFocus
          onClick={onKeep}
          className="rounded-md px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100"
        >
          {keepLabel}
        </button>
        <button
          type="button"
          // Not `disabled`: the button would turn grey for a moment.
          aria-disabled={!ready || undefined}
          onClick={() => ready && onAction()}
          className="rounded-md bg-red-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-800"
        >
          {actionLabel}
        </button>
      </div>
    </Modal>
  );
}
