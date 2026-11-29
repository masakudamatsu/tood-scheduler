# 0034: Code that moves focus after a tap hides the focus ring

- **Status:** accepted
- **Date:** 2026-11-29

## Context

The focus ring shows keyboard users where they are. Browsers show it after a key press, and hide it after a tap or a click.

When code moves focus, the browser has to guess. Safari guesses from the element that had focus before. In #16, closing a popup with a tap put focus back on the button that opened it, and Safari showed the ring there, because the last thing focused in the popup was a text field ([0033](0033-popups-use-native-dialog.md)).

`focus({ focusVisible: false })` tells the browser not to show the ring. But it isn't Baseline Widely available yet, so it needs a fallback ([0031](0031-baseline-widely-available.md)).

## Decision

When code moves focus because of a tap or a click, it then calls `hideFocusRing` in [src/lib/focus.ts](../../src/lib/focus.ts). That uses `focusVisible: false` where the browser has it, and a CSS fallback where it doesn't. When code moves focus because of a key press, it leaves the ring alone.

We decided against:

- **Always hiding the ring when code moves focus.** After a key press, a keyboard user needs the ring to see where focus went.
- **`focusVisible: false` with no fallback.** In browsers without it, the ring would still show after a tap.
- **A fallback of its own in each place that moves focus.** One helper keeps the fallback in one place, so it's easy to remove later.

## Consequences

- New code that moves focus has to ask: was this a tap or a key press? Only after a tap does it call `hideFocusRing`.
- Focus that the browser moves by itself, such as `autofocus` when a popup opens, doesn't need it.
- Until `focusVisible` is Widely available, there are two ways the ring gets hidden, so a bug can show in only some browsers. `tests/9-popup-focus.spec.ts` tests both.

**Revisit if:** the `focusVisible` option becomes Baseline Widely available. Then remove the CSS fallback, and `hideFocusRing` can call `focus({ focusVisible: false })` alone.
