# 0035: Add `refactor` to the commit types

- **Status:** accepted
- **Date:** 2026-11-29

## Context

[0030](0030-commit-type-by-what-changes-in-the-app.md) listed six commit types: `feat`, `fix`, `ci`, `test`, `docs` and `chore`. A change that moves or reshapes the app's code, without changing what the app does, had no type of its own, so it fell under `chore`, next to dependency updates and settings. In [#82](https://github.com/masakudamatsu/tood-scheduler/pull/82), Masa moved the focus ring helper out of `Popup.tsx` into `src/lib/focus.ts` and typed that commit `refactor`, which the rules didn't allow yet ([#89](https://github.com/masakudamatsu/tood-scheduler/issues/89)).

## Decision

Keep 0030's rule: pick the type by what changes for people using the app. Add `refactor`, from [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), for changes to the app's own code (`src/`) that don't change what the app does, such as moving, renaming or splitting code. `chore` keeps dependencies, settings and tooling.

If a change in `src/` also changes what people see or do, it's `feat` or `fix`, not `refactor`.

## Consequences

- The history shows which commits only reshape the app's code. These are worth a look when something breaks, even though they weren't meant to change anything.
- `232e0ff refactor(focus): …` now follows the rules.

**Revisit if:** picking between `refactor` and `chore` often takes thought, or a change doesn't fit any type.
