# 0037: Three risk tiers decide who merges

- **Status:** accepted
- **Date:** 2026-11-29

## Context

On 2026-11-22 Masa planned to let agents merge some pull requests on their own ([#62](https://github.com/masakudamatsu/tood-scheduler/issues/62)). That needs a shared answer to "how risky is this change?" before the pull request template ([0036](0036-pull-request-template.md)) can ask for it. The tiers were written into #62 at first, then moved to [docs/risk-tiers.md](../risk-tiers.md) so agents can use them now ([#66](https://github.com/masakudamatsu/tood-scheduler/issues/66)).

## Decision

Three tiers, defined in [docs/risk-tiers.md](../risk-tiers.md). High: Masa merges. Medium: Masa merges after CodeRabbit's review and proof that it works. Low: an agent may merge once CI passes and every review comment is dealt with: fixed, or answered with a reason for not changing it. A pull request gets the highest tier any part of it falls into, and the higher tier when in doubt.

High covers what could lose or leak users' data, lock people out, weaken the red border for overloaded days, or change the rules agents follow, plus product decisions and one-way doors.

## Consequences

- Agents only ever merge docs, tests, text, styling and small fixes.
- Most work that touches the app's logic still waits for Masa.
- An agent may turn down a CodeRabbit suggestion and still merge, as long as it replies with a reason. We didn't choose the stricter rule, where any open comment sends the pull request to Masa: CodeRabbit often makes small optional suggestions, and low-risk work would wait on Masa for them.
- Until #62 adds a CI check, nothing stops an agent from choosing too low a tier. Agents don't merge until then, so this doesn't matter yet.

**Revisit if:** Masa often merges high-tier pull requests without changes (the tier is too strict), or a low-tier pull request breaks something (too loose), or an agent's reason for turning down a review comment turns out to be wrong.
