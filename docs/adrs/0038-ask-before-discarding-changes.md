# 0038: Popups ask before throwing away changes, in their own bottom row

- **Status:** accepted
- **Date:** 2026-11-29

## Context

A tap outside a popup, Escape or Cancel closed it straight away, and threw away whatever the user had typed (#19). A stray tap on the dark area around the popup is easy on a phone.

The `modern-web-guidance` skill says to check for changes in the dialog's `cancel` event. The browser sends that event before it closes a dialog on Escape, a tap outside or the back gesture. The skill also warns: the question must not put a button that throws changes away under the user's finger, so a second tap at the same spot can't discard them.

## Decision

If the user has changed a field, the popup stays open and asks "Discard your changes?" in its own bottom row. Keep editing takes Cancel's place and gets focus. Discard comes in to its left. Save stays where it is. The line with the question always takes its space, even when hidden, so nothing moves when it shows. With no changes, the popup closes straight away, as before.

`Modal` in [Popup.tsx](../../src/components/Popup.tsx) takes a `keepOpen` check. It runs on `cancel`, and again on `close`. That's because the browser sometimes closes the dialog anyway: when Escape is pressed again and again with no tap or typing in between, it skips the `cancel` event or ignores `preventDefault()`. Then `Modal` opens the dialog again at once. The test that presses Escape three times fails without this.

We decided against:

- **A separate question box over the popup, like "Delete this task?".** It sits near the top of the screen, which is where a tap outside the sheet lands on a phone. A second tap could hit Discard.
- **`closedby="none"` while there are changes.** Then Escape and a tap outside would do nothing at all in Chrome, so the user wouldn't be asked. Safari ignores `closedby` anyway.
- **`window.confirm()`.** The browser decides where that box goes ([0033](0033-popups-use-native-dialog.md)).

## Consequences

- Each popup has a blank line above its buttons, where the question shows.
- A popup made with `Popup` gets the question by passing `changed`. A `Modal` used on its own, like the delete question, closes as before.
- The Safari fallback for a tap outside sends a `cancel` event before it closes, so the same check runs there too.

**Revisit if:** browsers stop closing a dialog on repeated Escape when `cancel` is prevented. Then `Modal` no longer needs to open it again on `close`.
