"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { hideFocusRing } from "@/lib/focus";

// Safari doesn't support closedby="any" yet, so it needs our own code for a
// tap outside (docs/adrs/0031).
const needsTapOutsideFallback =
  typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype);

/**
 * Call this first in the click handler of a button that opens a popup.
 * When a popup closes, the browser puts focus back on whatever had focus when
 * it opened. Safari doesn't focus a button when you click it, so without this
 * there's nothing to go back to (docs/adrs/0033).
 */
export function focusOpener(e: React.MouseEvent<HTMLElement>) {
  e.currentTarget.focus();
}

/**
 * A native <dialog>, open over the page while it's mounted. The browser keeps
 * focus inside it, closes it on Escape or a tap outside, and puts focus back
 * on the button that opened it (if that button calls focusOpener). Escape
 * closes only the top dialog, so a question opened over another dialog closes
 * first.
 *
 * onClose runs when the user closes it. The parent then removes it.
 *
 * keepOpen runs first when the user asks to close it with Escape, a tap
 * outside or the back gesture. If it returns true, the dialog stays open
 * (docs/adrs/0038).
 */
export function Modal({
  onClose,
  keepOpen,
  className,
  children,
  ...aria
}: {
  onClose: () => void;
  keepOpen?: () => boolean;
  className?: string;
  children: ReactNode;
  role?: "alertdialog";
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  const keepOpenRef = useRef(keepOpen);
  useEffect(() => {
    onCloseRef.current = onClose;
    keepOpenRef.current = keepOpen;
  });

  // A layout effect, so its cleanup runs before React removes the dialog.
  // close() puts focus back on the opener; removing the dialog doesn't.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;

    // When the popup opens or closes, Safari shows the focus ring even after a
    // tap or a click, because the last thing focused was a text field
    // (docs/adrs/0034).
    const hideRingOn = (el: Element | null) => {
      if (el instanceof HTMLElement && el === document.activeElement) hideFocusRing(el);
    };

    // The close event comes a moment after close(). By then React may have
    // opened the dialog again (in development it runs effects twice).
    const handleClose = () => {
      if (dialog.open) return;
      // The browser may skip the cancel event, or ignore preventDefault(),
      // for example on Escape pressed again and again with no tap or typing
      // in between. Then open it again rather than lose the user's changes.
      if (keepOpenRef.current?.()) {
        dialog.showModal();
        return;
      }
      hideRingOn(opener);
      onCloseRef.current();
    };
    const handleCancel = (e: Event) => {
      if (keepOpenRef.current?.()) e.preventDefault();
    };
    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);
    dialog.showModal();
    hideRingOn(document.activeElement);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
      if (dialog.open) {
        dialog.close();
        hideRingOn(opener);
      }
    };
  }, []);

  useEffect(() => {
    if (!needsTapOutsideFallback) return;
    const dialog = ref.current!;
    // A tap on the backdrop has the dialog as its target, but so does a tap on
    // the dialog's own padding. So check where the pointer is too.
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      const offBox =
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      return e.target === dialog && offBox;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    // Both the press and the release must be outside, so selecting text
    // and letting go over the backdrop doesn't close it. A cancel event
    // first, like closedby="any" sends, so keepOpen can stop it.
    const onUp = (e: PointerEvent) => {
      if (!pressedOutside || !outside(e)) return;
      if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      // React doesn't know this attribute yet.
      {...{ closedby: "any" }}
      {...aria}
      className={`bg-white text-inherit shadow-xl backdrop:bg-stone-900/30 ${className ?? ""}`}
    >
      {children}
    </dialog>
  );
}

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
