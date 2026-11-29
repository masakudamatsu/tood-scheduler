"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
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
  // Goes up each time the popup asks, so Keep editing gets focus every time.
  const [askCount, setAskCount] = useState(0);
  const keepEditingRef = useRef<HTMLButtonElement>(null);
  const questionId = useId();

  function ask() {
    setAsking(true);
    setAskCount((n) => n + 1);
  }

  useEffect(() => {
    const button = keepEditingRef.current;
    if (!askCount || !button) return;
    button.focus();
    hideFocusRing(button);
  }, [askCount]);

  return (
    <Modal
      aria-label={label}
      onClose={onClose}
      keepOpen={() => {
        if (!changed) return false;
        ask();
        return true;
      }}
      className="mx-auto mt-auto mb-0 max-h-[90vh] w-full max-w-xl rounded-t-2xl p-4 sm:my-auto sm:rounded-2xl"
    >
      <form onSubmit={onSubmit}>
        {children}
        {/* Always takes its space, so nothing moves when it shows. */}
        <p
          id={questionId}
          className={`mt-4 text-right text-sm font-medium text-stone-700 ${asking ? "" : "invisible"}`}
        >
          Discard your changes?
        </p>
        {/* Right-aligned, so Discard comes in on the left and Save stays put.
            Keep editing takes Cancel's place, so a second tap on Cancel
            can't discard. */}
        <div className="mt-1 flex items-center gap-2">
          {actions}
          <div className="ml-auto flex items-center gap-2">
            {asking && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
              >
                Discard
              </button>
            )}
            {asking ? (
              <button
                key="keep-editing"
                ref={keepEditingRef}
                type="button"
                aria-describedby={questionId}
                onClick={() => setAsking(false)}
                className="rounded-md px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100"
              >
                Keep editing
              </button>
            ) : (
              <button
                key="cancel"
                type="button"
                onClick={() => (changed ? ask() : onClose())}
                className="rounded-md px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saveDisabled}
              className="rounded-md bg-teal-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
