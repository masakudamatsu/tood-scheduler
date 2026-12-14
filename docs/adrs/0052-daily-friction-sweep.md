# 0052: Friction gets a priority, and a daily sweep fixes it

- **Status:** accepted
- **Date:** 2026-12-14

## Context

The `report-friction` skill files what slowed agents down, and marks a friction that happens again with `friction-repeated` ([0044](0044-report-friction-after-the-merge.md)). But nothing fixed those issues until Masa asked. Now that issues have priority labels ([0051](0051-priority-labels-and-pick-issue.md)), an agent can fix them on its own, most urgent first ([#109](https://github.com/masakudamatsu/tood-scheduler/issues/109)).

## Decision

What still holds from 0044:

- After a pull request is merged, the `report-friction` skill reviews the pull request on GitHub (reviews, extra commits, failed checks) and every Claude Code session for its branch on the computer that runs the skill. It waits for the merge, so the review rounds count too. It's a skill of its own, not a step of `work-on-issue`, because it runs at a different time.
- **Only friction that happens again gets fixed.** The first report is a `friction` issue with no other label. When the same cause shows up again, the skill comments on the earlier issue, reopens it if it was closed, and adds `friction-repeated`.
- The Friction issue template is an issue form (YAML), so its fields can be required.

What's new:

- A repeat also gets a priority label (`P1`, `P2` or `P3`), chosen by how much time the friction costs.
- Friction that put data at risk or broke a "Never do" rule gets `P0` on its first report, so it gets fixed without waiting for a repeat. The skill still puts it at the top of its final message for Masa.
- A **friction sweep** runs once a day as a Claude Code routine (a task Claude Code runs on a schedule, in the cloud). Its steps are in [docs/routines/friction-sweep.md](../routines/friction-sweep.md), and the routine's prompt only says to follow that file. So a change to the sweep goes through a pull request like any other change, instead of being edited in a dashboard where nobody reviews it.
- The sweep closes friction that's already fixed or wasn't a real problem, with a note. It closes, as not planned, friction seen only once that is more than 90 days old, so the list stays short; a later repeat reopens it.
- Then it fixes the top friction with a priority label, picked by `pick-issue`. It opens at most one pull request a run, and never merges it: Masa does. If it can't fix the issue, it adds `friction-skipped` and a comment saying what Masa needs to decide.

## Consequences

- Repeated friction gets fixed without Masa asking, at most one pull request a day.
- Spotting a repeat, and choosing its priority, are judgment calls. Titles that name the cause, not the task, make matches easier.
- The routine runs in the cloud, so it sees only what's on GitHub and in the repo, not the session files on Masa's Mac. It needs a `gh` token that can open pull requests, so it could also merge one; only the rule in its steps stops that.
- Masa sets up and turns on the routine by hand.

**Revisit if:** the sweep opens pull requests Masa keeps rejecting, `friction-skipped` issues pile up, or friction issues pile up with no repeats among them.
