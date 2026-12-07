# 0041: A card dropped on a day goes into the nearest spot

- **Status:** accepted
- **Date:** 2026-12-07

## Context

When the user dropped a card on a day but not on a card (on the date, or in a gap between cards), the card went to the bottom of that day's list. Dropping it on the date put it at the bottom, the spot furthest from where the user let go (issue #87).

## Decision

A card dropped on a day goes into the spot nearest to where it is dropped. When the pointer is over a day but not over a card, the drop target is that day's card nearest to the dragged card. The dragged card then goes above or below it, as if dropped on that card. Only a day with no cards is a drop target itself. See `collisionDetection` in [Scheduler.tsx](../../src/components/Scheduler.tsx).

We pick the target while dragging, not only when the user lets go, so the preview during the drag shows the same spot.

## Consequences

- Dropped on a day's date, a card goes to the top. Dropped below the last card, it goes to the bottom. This applies to a card's own day too.
- To find the cards of a day, the code relies on each day's list of cards (dnd-kit's `SortableContext`) having the day as its id.

**Revisit if:** users want a drop on a day to always put the card at the bottom, or we replace dnd-kit.
