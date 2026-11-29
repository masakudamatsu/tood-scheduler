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

/**
 * Hide the focus ring on an element that has focus, until focus leaves it.
 * Call it when code has moved focus because of a tap or a click, not a key
 * press. Without the focusVisible option, a data-tapped mark hides the ring
 * with CSS (globals.css).
 */
export function hideFocusRing(el: HTMLElement) {
  if (focusVisibleWorks) {
    el.blur();
    // TypeScript doesn't know this option yet.
    el.focus({ focusVisible: false } as FocusOptions);
    return;
  }
  el.dataset.tapped = "";
  el.addEventListener("blur", () => delete el.dataset.tapped, { once: true });
}
