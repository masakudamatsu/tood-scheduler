# 0040: CodeRabbit reviews pull requests into `main`, except skill updates

- **Status:** accepted
- **Date:** 2026-12-07

## Context

[0026](0026-coderabbit-reviews-pull-requests.md) had CodeRabbit review every pull request into `main`. The Update skills workflow ([0028](0028-weekly-skill-updates.md)) opens a pull request each week that brings in the latest `modern-web-guidance` skill. CodeRabbit already skipped the skill's own files ([0027](0027-modern-web-guidance-skill.md)), but it still reviewed the pull request: it looked at `skills-lock.json` and checked the description against our template. On [#96](https://github.com/masakudamatsu/tood-scheduler/pull/96), all it found was that the description doesn't follow the template.

Google tests the skill before it releases an update ([their evals](https://github.com/googlechrome/modern-web-guidance#-evals-to-prove-this-works-well)). So a review of these pull requests uses up one of CodeRabbit's reviews (about 10 an hour) and finds nothing that matters ([#100](https://github.com/masakudamatsu/tood-scheduler/issues/100)).

## Decision

Keep 0026's rules: CodeRabbit reviews each pull request into `main` once it's ready for review, skips drafts, reads `AGENTS.md` and the skills as rules to check, looks closely at changed test results, writes in plain English, and leaves out the parts of its comments nobody here needs.

Add one exception: CodeRabbit skips a pull request whose title contains `chore(skills): update modern-web-guidance`. The workflow always sets this title. The setting is `ignore_title_keywords` in [.coderabbit.yaml](../../.coderabbit.yaml).

We decided against two other ways to skip these pull requests:

- **Skip every pull request opened by GitHub Actions.** That would also skip pull requests that a future workflow opens, which may need a review.
- **Have the workflow add a label, and skip pull requests with that label.** CodeRabbit may start its review before the label is added.

## Consequences

- Skill updates don't use up CodeRabbit's reviews. Masa still reads what changed and merges them: changes to skills are in the High tier ([docs/risk-tiers.md](../risk-tiers.md)).
- If the workflow's title changes, CodeRabbit reviews these pull requests again. A comment next to the title in [update-skills.yml](../../.github/workflows/update-skills.yml) says so.
- The skip matches any title that contains those words. If the workflow later updates another skill too, its title becomes `chore(skills): update modern-web-guidance, <other skill>`, and CodeRabbit skips that pull request too. Whoever adds the skill decides whether that's fine, or changes the setting.

**Revisit if:** the workflow updates a skill that isn't tested before release, or a skill update breaks something that a review would have caught.
