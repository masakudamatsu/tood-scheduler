# 0044: Report friction after the merge, and fix only what repeats

- **Status:** superseded by [0052](0052-daily-friction-sweep.md)
- **Date:** 2026-12-10

## Context

Problems agents run into (a confusing rule, a command that needs several tries, a flaky check) were only fixed when Masa noticed them ([#67](https://github.com/masakudamatsu/tood-scheduler/issues/67)). We want agents to report them, so the setup gets better where it keeps slowing agents down ([#108](https://github.com/masakudamatsu/tood-scheduler/issues/108)).

## Decision

- After a pull request is merged, the `report-friction` skill reviews the pull request on GitHub (reviews, extra commits, failed checks) and every Claude Code session for its branch on the computer that runs the skill (found by branch in Claude Code's session files, in a folder named after the repo's path, so the skill works out the folder instead of naming one). It waits for the merge, so the review rounds count too. It's a skill of its own, not a step of `work-on-issue`, because it runs at a different time.
- **Only friction that happens again gets fixed.** One pull request can hit several problems that never come back, and fixing each one would fill the repo with rules nobody needs. So the first report of a friction is a `friction` issue with no other label. When the same cause shows up again, the skill comments on the earlier issue, reopens it if it was closed, and adds `friction-repeated`.
- Friction that put data at risk or broke a "Never do" rule doesn't wait for a repeat: the skill puts it at the top of its final message, for Masa to decide.
- Masa runs the skill by hand first, to tune it before anything acts on its reports. Priority labels, and a sweep that fixes `friction-repeated` issues, come later ([#109](https://github.com/masakudamatsu/tood-scheduler/issues/109)).
- The Friction issue template is an issue form (YAML), so its fields can be required. The older Bug, Chore and Feature templates stay as they are.

## Consequences

- Repeated friction gets noticed without Masa watching every session.
- Spotting a repeat is a judgment call. If the agent misses that two reports share a cause, neither gets `friction-repeated`. Titles that name the cause, not the task, make matches easier.
- Session files exist only on the computer where the sessions ran, so a cloud agent, or anyone else running the skill, sees only their own sessions and what's on GitHub.
- `gh issue create` can't fill in a form, so the skill writes the body with the form's headings and adds the label itself.
- The repo is public and session files can hold private text, so the skill posts only in its own words, and a hook checks its posts ([0045](0045-block-private-text-in-github-posts.md)).

**Revisit if:** the same friction gets opened as separate issues more than once, or friction issues pile up with no repeats among them.
