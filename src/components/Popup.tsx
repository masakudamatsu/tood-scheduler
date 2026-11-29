"use client";

import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { focusOpener, Modal } from "./Modal";
import { Question } from "./Question";

/**
 * A form that pops up over the page: a sheet at the bottom on phones, a box in
 * the middle on wider screens. A tap outside it, the Escape key or Cancel
 * closes it. If the user has changed something (`changed`), it asks first:
 * "Discard your changes?", with Keep editing and Discard (docs/adrs/0038).
 *
 * The bottom row has `actions` (such as Delete) on the left, and Cancel and
 * Save on the right.
 */
export default function Popup({
  label,
  changed,
  onClose,
  onSubmit,
  saveDisabled,
  actions,
  children,
}: {
  label: string;
  changed: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  saveDisabled?: boolean;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [asking, setAsking] = useState(false);

  return (
    <>
      <Modal
        aria-label={label}
        onClose={onClose}
        keepOpen={() => {
          if (!changed) return false;
          setAsking(true);
          return true;
        }}
        className="mx-auto mt-auto mb-0 max-h-[90vh] w-full max-w-xl rounded-t-2xl p-4 sm:my-auto sm:rounded-2xl"
      >
        <form onSubmit={onSubmit}>
          {children}
          <div className="mt-5 flex items-center gap-2">
            {actions}
            <button
              type="button"
              onClick={(e) => {
                if (!changed) return onClose();
                focusOpener(e);
                setAsking(true);
              }}
              className="ml-auto rounded-md px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveDisabled}
              className="rounded-md bg-teal-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
      {asking && (
        <Question
          title="Discard your changes?"
          text="What you've typed here will be lost."
          keepLabel="Keep editing"
          actionLabel="Discard"
          onKeep={() => setAsking(false)}
          onAction={() => {
            // Close the question first, while Cancel is still there for it to
            // put focus back on. Then the popup puts focus back on the button
            // that opened it. Closed together, focus would be lost.
            flushSync(() => setAsking(false));
            onClose();
          }}
          slowAction
        />
      )}
    </>
  );
}
