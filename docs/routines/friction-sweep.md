# Friction sweep

A Claude Code routine (a task Claude Code runs on a schedule, in the cloud) that runs once a day. It tidies the `friction` issues and fixes the most urgent one: one that happened again, or one that put data at risk ([0052](../adrs/0052-daily-friction-sweep.md)).

## Set it up

Masa does this by hand, once:

1. In Claude Code, make a routine for this repo (`/schedule`, or the Routines page on claude.ai).
2. Set it to run every day at night in Japan time, at a minute other than 0, for example 04:17 ([0029](../adrs/0029-schedules-avoid-minute-zero.md)).
3. Give it this prompt, and nothing else, so the steps below stay under review like any other change:

   > Follow docs/routines/friction-sweep.md on the main branch.

4. Let it use `gh` with a token that can comment on, label and close issues, push branches and open pull requests, and nothing more (no settings, no secrets). Such a token could still merge a pull request: the steps below say never to, and `main` takes changes only through pull requests ([0010](../adrs/0010-main-is-protected.md)).
5. Run it once by hand and read what it did.

## Steps for the agent

Masa has said yes to everything below: commenting on, labelling and closing `friction` issues, and the commits, push and pull request that `work-on-issue` makes. Don't wait for anyone to confirm. **Never merge a pull request, and never push to `main`.** AGENTS.md applies as in any other task. Write every comment in plain English and your own words: the repo is public.

If `gh` isn't signed in, stop and say so.

### 1. Close friction that's fixed or wasn't real

List every open friction issue. `gh issue list` shows only 30 by default, so ask for all of them:

```
gh issue list --state open --limit 1000 --search "label:friction" --json number,title,labels,body,createdAt,comments
```

For each one, read the issue and check `main` for the cause it names:

- **Fixed:** a later change already removed the cause (for example, the rule it asked for is now in AGENTS.md or a skill). Close it with a note that names the commit or pull request that fixed it: `gh issue close <number> --reason completed --comment "<note>"`.
- **Not a real problem:** the issue misread a rule, or what it asks for goes against a decision record or a "Never do" rule. Close it with a note that says why: `gh issue close <number> --reason "not planned" --comment "<note>"`.

If you aren't sure, leave it open.

### 2. Close friction that didn't happen again

A friction that happens again gets the `friction-repeated` label, so a `friction` issue without it has been seen only once. Close each one opened more than 90 days ago, unless it has `P0`, as not planned. Put the date 90 days ago in place of `<date>`, as `YYYY-MM-DD`:

```
gh issue list --state open --limit 1000 --search "label:friction -label:friction-repeated -label:friction-skipped -label:P0 created:<<date>" --json number,title
gh issue close <number> --reason "not planned" --comment "Closing: this hasn't happened again in 90 days. If it does, report-friction reopens this issue."
```

### 3. Fix the top friction

Follow the `pick-issue` skill for the `friction` label. Only two kinds of friction issue have a priority label, so only they can be picked: those that happened again (`friction-repeated`), and those that put data at risk or broke a "Never do" rule (`P0` from the first report). `pick-issue` takes the oldest one at the highest priority and hands it to `work-on-issue`, which opens a pull request. Masa reviews and merges it.

- Work on **at most one issue** in a run, so Masa gets at most one new pull request a day.
- If `pick-issue` finds nothing, do nothing more.
- If you can't fix it (it needs a decision from Masa, a change to a dashboard, or something AGENTS.md says only Masa does), don't open a pull request. Add the `friction-skipped` label and comment on the issue with what stopped you and what Masa would need to decide. Then stop: the next run picks the next issue.

### 4. Finish

End with a short list: the issues you closed and why, and the pull request you opened or the issue you skipped. If you did nothing, say so.
