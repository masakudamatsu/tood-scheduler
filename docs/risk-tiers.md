# Risk tiers

Every pull request says how risky it is, on the `Risk tier:` line of its description ([the template](../.github/pull_request_template.md)). The tier says who may merge it. Until agents are allowed to merge ([#62](https://github.com/masakudamatsu/tood-scheduler/issues/62)), Masa merges every pull request.

## How to choose

- A pull request gets the highest tier that any part of it falls into.
- When you're unsure between two tiers, pick the higher one.
- Write one line on why you chose the tier.

## Review comments

Whatever the tier, deal with every review comment, from CodeRabbit or a person, before the pull request merges: fix it, or reply with the reason you're not changing it. "CI passes" alone isn't enough, because review comments don't make CI fail.

## High: Masa merges

Changes that could lose or leak users' data, lock people out, weaken the app's main feature, or change the rules agents follow:

- The database: `supabase/schema.sql`, its access rules (Row Level Security), and the task store.
- Sign-in.
- The hours logic: a day's total hours, the daily limit, the 8-hour default, and the red border for overloaded days.
- Work on a "Decide…" issue, which asks Masa for a product decision.
- The rules agents follow: `AGENTS.md`, `CLAUDE.md`, the skills, the CI workflows, CodeRabbit's settings, and the branch rules for `main`.
- Anything that's a one-way door: hard to undo once it's merged.

## Medium: Masa merges after CodeRabbit's review and proof that it works

- A new feature in the app's screens.
- A new or updated dependency (a package in `package.json`).

## Low: an agent may merge once CI passes and every review comment is dealt with

- Docs, tests only, text, styling, and small bug fixes outside the high list.
