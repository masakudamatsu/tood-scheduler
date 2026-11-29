// Why and when to use this: docs/adrs/0034-hide-focus-ring-after-a-tap.md

// focus({ focusVisible: false }) isn't Baseline Widely available yet
// (docs/adrs/0031). A browser that knows the option reads it, so this getter
// tells us whether it's there.
let focusVisibleWorks = false;
if (typeof document !== "undefined") {
  document.createElement("button").focus({
    get focusVisible() {
      focusVisibleWorks = true;
      return false;
    },
  } as FocusOptions);
}

// Whether the last key or pointer press on the page was a key.
let lastPressWasKey = false;
if (typeof document !== "undefined") {
  const options = { capture: true, passive: true };
  document.addEventListener(
    "keydown",
    () => {
      lastPressWasKey = true;
      // A key press can bring the ring back without moving focus, so the
      // fallback's mark has to go too.
      const el = document.activeElement;
      if (el instanceof HTMLElement) delete el.dataset.tapped;
    },
    options
  );
  document.addEventListener("pointerdown", () => (lastPressWasKey = false), options);
}

/**
 * Call it right after code moves focus to an element. If the last press was a
 * tap or a click, it hides the focus ring there until focus leaves it or a
 * key is pressed. After a key press it does nothing, and a text field keeps
 * its ring. Without the focusVisible option, a data-tapped mark hides the
 * ring with CSS (globals.css).
 */
export function hideFocusRing(el: HTMLElement) {
  if (lastPressWasKey || !el.matches(":focus-visible")) return;
  if (el.matches("textarea, select, [contenteditable], input:not([type=checkbox], [type=radio])")) {
    return;
  }
  if (focusVisibleWorks) {
    el.blur();
    // TypeScript doesn't know this option yet.
    el.focus({ focusVisible: false } as FocusOptions);
    return;
  }
  el.dataset.tapped = "";
  el.addEventListener("blur", () => delete el.dataset.tapped, { once: true });
}
