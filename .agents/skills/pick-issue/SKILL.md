---
name: pick-issue
description: Find the next GitHub issue to work on - the oldest one at the highest priority, skipping issues that wait for Masa, are blocked, or already have a pull request - and hand it to work-on-issue. Changes nothing itself. Use when Masa says "work on the next issue" or asks what to work on next, or when a routine needs the top issue with a given label, such as friction-repeated.
---

This skill only chooses an issue. It doesn't change any file or anything on GitHub.

## Labels

- **Priority:** `P0` (urgent: the app is broken or data is at risk), `P1` (high: next up), `P2` (normal), `P3` (low: nice to have). An issue with no priority label is never picked.
- `needs-decision`: waits for Masa to make a product decision. Never picked.
- `friction`: something slowed an agent down. The first report has no priority label, so it isn't picked, unless it put data at risk or broke a "Never do" rule in AGENTS.md: then it gets `P0` straight away.
- `friction-repeated`: the same friction happened again, so it's worth fixing. It gets a priority label then.
- `friction-skipped`: the friction sweep left this friction issue for Masa, with a comment saying why. Never picked.
- `cleanup`: something to remove once its "Ready when" check holds.

## Steps

1. Ask GitHub for the oldest open `P0` issue by `masakudamatsu` that isn't waiting for Masa, isn't blocked by another issue, and has no pull request yet:

   ```
   gh issue list --state open --limit 1 --json number,title,labels --search "author:masakudamatsu label:P0 -label:needs-decision -label:friction-skipped -is:blocked -linked:pr sort:created-asc"
   ```

   If you were asked for issues with a given label (for example `friction-repeated`), add `label:<that label>` to the search.

2. If it returns nothing, run it again with `P1`, then `P2`, then `P3`. Stop at the first one that returns an issue.

   GitHub does the filtering and sorting, so no issue is missed (a plain `gh issue list` shows only the newest 30). Keep every filter inside `--search`: `gh` ignored `--label` when `--search` was given.

3. If none of the four returns an issue, tell Masa there's nothing to pick, and stop.

4. Say which issue you picked and why, in one line: its number, title and priority.

5. If you were asked only what to work on next, stop there. Otherwise, work on it by following the `work-on-issue` skill for that issue number, from its first step.
