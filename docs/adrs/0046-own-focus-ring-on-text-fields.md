# 0046: Text fields draw a focus ring of our own

- **Status:** accepted
- **Date:** 2026-12-10

## Context

On an iPhone (iOS 18.3), the Hours field in the new task popup showed its blue focus ring only on some sides: on the left and right when tapped, and only along the bottom once a number was typed (#97). The ring was the browser's own, with `outline-style: auto`. Safari decides how to draw that kind of ring, and it draws it wrong around this field.

The `modern-web-guidance` accessibility guide says to leave the focus ring to the browser, unless a custom one is needed.

## Decision

Text fields (every `input` except checkboxes and radio buttons, `textarea` and `select`) draw a plain ring of our own when focused: a solid blue 2px outline, set once in [globals.css](../../src/app/globals.css). It sits in the base layer, so a field that sets its own outline with a Tailwind class keeps it. The task title does this: it has no ring and turns light grey when focused instead.

We decided against:

- **Fixing only the Hours field.** The same Safari ring is on every text field, so the same bug could show on any of them.
- **A `box-shadow` ring, such as Tailwind's `ring` classes.** Windows hides box shadows in its high contrast mode, so the ring would be lost there. An outline still shows.
- **A ring on a tapped date field in Safari.** Safari doesn't treat a tapped date field as `:focus-visible` (the browser's sign that the ring should show), because an iPhone opens its date picker instead. We leave that as it is.

## Consequences

- Every text field, now and later, gets the same ring with no extra class. `tests/12-field-focus-ring.spec.ts` checks it in both test browsers.
- Playwright can't run real iOS Safari ([0032](0032-test-in-chrome-and-iphone-webkit.md)), so the test checks that the ring is solid, not how iOS draws it. Masa checks on his iPhone.

**Revisit if:** iOS still draws only part of the ring, or the design needs a different ring for some fields.
