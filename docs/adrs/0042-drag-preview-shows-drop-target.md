# 0042: The drag preview shows its drop target, so tests can wait for it

- **Status:** accepted
- **Date:** 2026-12-08

## Context

The drag tests sometimes failed on CI, always in the iPhone (WebKit) project (issue #94). The test let go of the mouse right after its last move. dnd-kit, the drag-and-drop library, picks the drop target in a later React render, not in the mouse event itself. On a slow machine, the release came before that render, so the card dropped on a card or day the pointer had passed on the way.

A fixed pause before letting go would only make failures rarer. Other signals on the page didn't fit every drop: the day's highlight doesn't change for a drop in the card's own day, and in another day it doesn't say which card.

## Decision

The copy of the card that follows the pointer (the drag preview) carries a `data-test-drop-target` attribute: the id of the card, or of the empty day, it would drop on now. It is set from `onDragOver`, the same value dnd-kit hands to `onDragEnd`. Each card also carries its id in `data-test-task-id`, so tests can compare the two. Both names start with `data-test`, like every attribute only tests use ([0043](0043-test-only-attributes-start-with-data-test.md)).

Before letting go, the `dragCard` test helper waits until the preview has reached the pointer and its drop target is the one the test aims at. See [Scheduler.tsx](../../src/components/Scheduler.tsx) and [tests/helpers.ts](../../tests/helpers.ts).

## Consequences

- The drag tests no longer depend on how fast the machine is. A test in `6-reorder.spec.ts` lets go the moment the drop target appears, and the card still drops there.
- The page has two attributes that only tests use.
- Any new drag test should use `dragCard`, not move the mouse itself.

**Revisit if:** we replace dnd-kit, or drag tests start failing on CI again.
