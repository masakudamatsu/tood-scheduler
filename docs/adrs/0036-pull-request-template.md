# 0036: One pull request template, with lines a script can read

- **Status:** accepted
- **Date:** 2026-11-29

## Context

To let agents merge low-risk pull requests ([#62](https://github.com/masakudamatsu/tood-scheduler/issues/62)), a script and CodeRabbit need to find each pull request's risk tier and how it was tested. Before this, the `work-on-issue` skill had its own outline for the description (Issue, What changed, How to check, Tests, Database), and pull requests opened by hand had none ([#66](https://github.com/masakudamatsu/tood-scheduler/issues/66)). The parts come from `npx kcd-skills@latest autopilot templates`.

## Decision

Every pull request description follows [.github/pull_request_template.md](../../.github/pull_request_template.md): Intent, Why, Door, Risk tier, Cleanup, Testing, Database, Recap. Skills that open a pull request read that file and fill in every part. They don't keep their own copy of the outline.

The door and the risk tier are single lines, `Door: two-way` and `Risk tier: low`, so a script can read them. The template leaves them blank: a blank tier is treated as missing, never as low.

We kept two parts that the autopilot template doesn't have. Database, because Masa has to run `supabase/schema.sql` again before merging a change to it. How to check, as part of Testing, so a reviewer knows what to try in the app.

## Consequences

- A change to the outline happens in one file, and both people and agents get it.
- Renaming the `Door:` or `Risk tier:` lines breaks the script that reads them.

**Revisit if:** a part is left empty or written as "none" on most pull requests, or the script needs another line it can read.
