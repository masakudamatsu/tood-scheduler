# 0039: Priority labels, and agents report what slowed them down

- **Status:** accepted
- **Date:** 2026-12-01

## Context

Scheduled agents will pick issues to work on without Masa naming one ([#41](https://github.com/masakudamatsu/tood-scheduler/issues/41)). They need to know which issue comes first, and which ones wait for Masa's product decision. Before this, the repo had only the `bug`, `enhancement` and `chore` labels, so every open issue looked equally urgent. Problems agents ran into (a confusing rule, a flaky check) were only fixed when Masa noticed them ([#67](https://github.com/masakudamatsu/tood-scheduler/issues/67)).

## Decision

- Every open issue gets one priority label: `P0` (urgent: the app is broken or data is at risk), `P1` (high: next up), `P2` (normal) or `P3` (low: nice to have). Issues that wait for Masa also get `needs-decision`.
- When no issue is named, an agent takes the oldest issue at the highest priority, and skips issues that wait for Masa (`needs-decision`), are blocked by another issue, or already have a pull request. This rule is in its own `pick-issue` skill, not in `AGENTS.md`, because it matters only when picking an issue ([0018](0018-rules-for-some-tasks-in-skills.md)). It's not part of `work-on-issue` either, because each caller picks differently (the friction sweep wants only `friction-repeated` issues), while the work after picking is the same. `pick-issue` ends by handing the issue to `work-on-issue`.
- After a pull request is merged, the `report-friction` skill reviews the sessions that made it (found by branch in Claude Code's session files on Masa's Mac) and the pull request's reviews and checks. It waits for the merge so the review rounds count too. It's a skill of its own, not a step of `work-on-issue`, because it runs at a different time: Masa runs it after merging, and later the skill that merges (#62) can end with it.
- **Only friction that happens again gets fixed.** One pull request can hit several problems that never come back, and fixing each one would fill the repo with rules nobody needs. So the first report of a friction gets the `friction` label and no priority, and no agent picks it. When the same cause shows up again, the skill comments on the earlier issue, reopens it if it was closed, and adds `friction-repeated` and a priority. The daily sweep works only on those. One it leaves for Masa gets `friction-skipped`.
- The exception: friction that put data at risk or broke a "Never do" rule gets `P0` the first time.
- A friction issue that doesn't repeat within 90 days is closed as not planned, so the list stays short. A later repeat reopens it.
- Code that should go later gets a `cleanup` issue, using the Cleanup form. Its "Ready when" field is a check anyone can run, so the weekly dead-code removal can tell when it's time.
- The two new issue templates are issue forms (YAML), so their fields can be required. The older Bug, Chore and Feature templates stay as they are.

## Consequences

- Agents can pick work on their own, and the setup gets better where it keeps slowing agents down.
- Spotting a repeat is a judgment call. If the agent misses that two reports share a cause, neither gets `friction-repeated`. Titles that name the cause, not the task, make matches easier.
- Session files exist only on Masa's Mac, so a cloud agent sees only what's on GitHub.
- Masa has to give each new issue a priority. An issue with no priority label is never picked.
- `gh issue create` can't fill in a form, so agents write the body with the form's headings and add the labels themselves.

**Revisit if:** the same friction gets opened as separate issues more than once, or `friction-repeated` issues pile up faster than the sweep fixes them.
