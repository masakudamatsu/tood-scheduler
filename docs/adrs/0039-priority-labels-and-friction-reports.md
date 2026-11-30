# 0039: Priority labels, and agents report what slowed them down

- **Status:** accepted
- **Date:** 2026-12-01

## Context

Scheduled agents will pick issues to work on without Masa naming one ([#41](https://github.com/masakudamatsu/tood-scheduler/issues/41)). They need to know which issue comes first, and which ones wait for Masa's product decision. Before this, the repo had only the `bug`, `enhancement` and `chore` labels, so every open issue looked equally urgent. Problems agents ran into (a confusing rule, a flaky check) were only fixed when Masa noticed them ([#67](https://github.com/masakudamatsu/tood-scheduler/issues/67)).

## Decision

- Every open issue gets one priority label: `P0` (urgent: the app is broken or data is at risk), `P1` (high: next up), `P2` (normal) or `P3` (low: nice to have). Issues that wait for Masa also get `needs-decision`.
- When no issue is named, an agent takes the highest-priority issue and skips `needs-decision` ones. This rule is in the `work-on-issue` skill, not in `AGENTS.md`, because it matters only when picking an issue ([0018](0018-rules-for-some-tasks-in-skills.md)).
- After each pull request, the agent opens a `friction` issue for anything that slowed it down, using the Friction form. A daily sweep fixes them. One it leaves for Masa gets `friction-skipped`, so it isn't picked again.
- Code that should go later gets a `cleanup` issue, using the Cleanup form. Its "Ready when" field is a check anyone can run, so the weekly dead-code removal can tell when it's time.
- The two new issue templates are issue forms (YAML), so their fields can be required. The older Bug, Chore and Feature templates stay as they are.

## Consequences

- Agents can pick work on their own, and the setup gets better each time it slows an agent down.
- Masa has to give each new issue a priority. An issue with no priority label is never picked.
- `gh issue create` can't fill in a form, so agents write the body with the form's headings and add the labels themselves.

**Revisit if:** friction issues pile up faster than the sweep fixes them, or most of them are closed as not worth fixing.
