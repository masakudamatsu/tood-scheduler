# 0051: Priority labels, and how an agent picks the next issue

- **Status:** accepted
- **Date:** 2026-12-14

## Context

Agents will soon pick issues without Masa naming one: first the daily friction sweep ([0052](0052-daily-friction-sweep.md)), later other routines ([#109](https://github.com/masakudamatsu/tood-scheduler/issues/109)). They need to know which issue comes first, and which ones wait for Masa. Before this, the repo had only the `bug`, `enhancement` and `chore` labels, so every open issue looked equally urgent.

## Decision

- Every open issue gets one priority label: `P0` (urgent: the app is broken or data is at risk), `P1` (high: next up), `P2` (normal) or `P3` (low: nice to have). Issues that wait for Masa's decision also get `needs-decision`.
- When no issue is named, an agent takes the oldest issue at the highest priority. It skips issues with no priority label, with `needs-decision` or `friction-skipped`, issues blocked by another issue, and issues that already have a pull request. A caller can ask for one more label, such as `friction`.
- This rule lives in its own `pick-issue` skill, which only chooses and then hands the issue to `work-on-issue`. It isn't in AGENTS.md, because it matters only when picking ([0018](0018-rules-for-some-tasks-in-skills.md)). It isn't part of `work-on-issue` either: each caller picks differently, while the work after picking is the same. So `work-on-issue` always needs an issue number.
- GitHub does the filtering and sorting in one search, so no issue is missed: a plain `gh issue list` shows only the newest 30.

## Consequences

- Agents can pick work on their own, most urgent first.
- Masa has to give each new issue a priority. An issue with no priority label is never picked, so forgetting one is safe but means the issue waits.
- An issue blocked by another one isn't picked, so the "blocked by" links on GitHub have to be kept up to date.

**Revisit if:** issues with no priority label pile up, or agents keep picking issues Masa didn't want done yet.
