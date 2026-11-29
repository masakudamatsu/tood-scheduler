# 0034: Code that moves focus hides the focus ring after a tap

- **Status:** accepted
- **Date:** 2026-11-29

## Context

The focus ring shows keyboard users where they are. Browsers show it after a key press, and hide it after a tap or a click.

When code moves focus, the browser has to guess. Safari guesses from the element that had focus before. In #16, Safari showed the ring after a tap in two places, both times because the last thing focused was a text field ([0033](0033-popups-use-native-dialog.md)):

- On the button that opened a popup, when focus went back to it as the popup closed.
- On the Cancel button of the delete question, which gets focus when the question opens over the task details.

`focus({ focusVisible: false })` tells the browser not to show the ring. But it isn't Baseline Widely available yet, so it needs a fallback ([0031](0031-baseline-widely-available.md)).

## Decision

Whenever code moves focus, or opens something that moves it, such as a popup, it then calls `hideFocusRing` in [src/lib/focus.ts](../../src/lib/focus.ts). If the last press was a tap or a click, that hides the ring, with `focusVisible: false` where the browser has it and a CSS fallback where it doesn't. After a key press, and on a text field, it leaves the ring alone.

We decided against:

- **Always hiding the ring when code moves focus.** After a key press, a keyboard user needs the ring to see where focus went.
- **`focusVisible: false` with no fallback.** In browsers without it, the ring would still show after a tap.
- **A fallback of its own in each place that moves focus.** One helper keeps the fallback in one place, so it's easy to remove later.
- **Each caller deciding whether a tap or a key press came last.** The helper keeps track of it for the whole page, so a caller can't get it wrong.
- **Hiding the ring on text fields too.** It shows where typing will go, so browsers show it there even after a tap.

## Consequences

- New code that moves focus has one rule: call `hideFocusRing` right after. That includes focus the browser moves for us, such as `autoFocus` when a popup opens, because Safari can show the ring there too.
- Until `focusVisible` is Widely available, there are two ways the ring gets hidden, so a bug can show in only some browsers. `tests/9-popup-focus.spec.ts` tests both.

**Revisit if:** the `focusVisible` option becomes Baseline Widely available. Then remove the CSS fallback, and `hideFocusRing` can call `focus({ focusVisible: false })` alone.
