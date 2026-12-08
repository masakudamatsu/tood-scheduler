# 0043: Attributes only tests use start with `data-test`

- **Status:** accepted
- **Date:** 2026-12-08

## Context

Tests find elements by `data-testid`, and read some other `data-` attributes, such as whether a day is overloaded or a card's title. The app itself also uses `data-` attributes: `data-tapped` hides the focus ring after a tap ([focus.ts](../../src/lib/focus.ts), [globals.css](../../src/app/globals.css)). Nothing showed which attributes were only for tests. So someone could rename one, thinking it's safe, and break the tests. Or app code could start to rely on one, and it would no longer be only for tests.

## Decision

Every attribute that only tests use starts with `data-test`:

- `data-testid` names what kind of element it is, so tests can find it with `getByTestId()`. It doesn't change while the app runs.
- Other attributes that tests read, such as data or state, start with `data-test-`. For example: `data-test-overloaded` (whether a day is over its limit) and `data-test-drop-target` (where a dragged card would drop now).

Any other `data-` attribute belongs to the app. If app code needs a value that a `data-test-` attribute holds, it gets its own attribute, and the test one stays as it is.

We decided against putting a card's id or the drop target in `data-testid`. An element can have only one, every card already has `data-testid="task-card"` so tests can list a day's cards, and a test id that changes during a drag can't be used to find anything.

## Consequences

- The markup shows which attributes are only for tests. App code can change any other `data-` attribute without checking the tests, and tests never rely on one.
- The names are a little longer.

**Revisit if:** we start removing test attributes from the production build. Then one prefix to remove would make that easy.
