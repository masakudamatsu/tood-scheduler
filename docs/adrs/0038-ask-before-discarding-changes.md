# 0038: Popups ask before throwing away changes

- **Status:** accepted
- **Date:** 2026-11-29

## Context

A tap outside a popup, Escape or Cancel closed it straight away, and threw away whatever the user had typed (#19). A stray tap on the dark area around the popup is easy on a phone.

The `modern-web-guidance` skill says to check for changes in the dialog's `cancel` event. The browser sends that event before it closes a dialog on Escape, a tap outside or the back gesture. The skill also warns: the question must not put a button that throws changes away under the user's finger, so a second tap at the same spot can't discard them.

## Decision

If the user has changed a field, the popup stays open and asks "Discard your changes?" in a box near the top, like "Delete this task?". Both use `Question` in [Question.tsx](../../src/components/Question.tsx). Keep editing gets focus. Escape or a tap outside closes only the question. With no changes, the popup closes straight away, as before.

On a phone, a tap outside the popup lands above it, where the question box shows. So Discard ignores taps for half a second after the question opens. A quick second tap can't discard, and a real choice takes longer than that. "Delete this task?" doesn't need the wait: only the Delete button at the bottom opens it, so a second tap there lands outside the box.

`Modal` in [Modal.tsx](../../src/components/Modal.tsx) takes a `keepOpen` check. It runs on `cancel`, and again on `close`. That's because the browser sometimes closes the dialog anyway: when Escape is pressed again and again with no tap or typing in between, it skips the `cancel` event or ignores `preventDefault()`. Then `Modal` opens the dialog again at once.

We decided against:

- **The question in the popup's own bottom row**, with Keep editing in Cancel's place. Nothing moves under the finger, but after a tap above the popup the user is looking at the top of the screen, and the question at the bottom was easy to miss.
- **The box placed over the popup instead of at the top.** Cancel is there, so a second tap on Cancel could land on Discard.
- **`closedby="none"` while there are changes.** Then Escape and a tap outside would do nothing at all in Chrome, so the user wouldn't be asked. Safari ignores `closedby` anyway.
- **`window.confirm()`.** The browser decides where that box goes ([0033](0033-popups-use-native-dialog.md)).

## Consequences

- A popup made with `Popup` gets the question by passing `changed`. A `Modal` used on its own, like a question, closes as before.
- Discard uses `aria-disabled` during the wait, not `disabled`, so it doesn't turn grey for a moment.
- The Safari fallback for a tap outside sends a `cancel` event before it closes, so the same check runs there too.

**Revisit if:** users find the half-second wait on Discard gets in their way, or browsers stop closing a dialog on repeated Escape when `cancel` is prevented (then `Modal` no longer needs to open it again on `close`).
