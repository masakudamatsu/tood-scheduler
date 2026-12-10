# 0047: Keep a failed test's error before running the tests again

- **Status:** accepted
- **Date:** 2026-12-10

## Context

A test that fails now and then (#116) failed in #113 and again in #117. Both times, its error was lost, so its cause is still unknown. The test runner did print the full error, and kept a trace (a recording of the test that `npx playwright show-trace` replays) in `test-results/`. But the agent read only the last lines of the output, where the error isn't shown. Then it ran the tests again to see whether the test was flaky, and each run of the tests deletes `test-results/`.

## Decision

When a test fails, the agent reads its full error before running the tests again. If the test might be flaky, the agent first copies the error and the test's folder in `test-results/` to a folder outside the repo. Then it writes the test's name and the first lines of the error on the pull request: in the Testing section, or in its reply after a review. `report-friction` reads both, so a friction report can quote the error.

The rule is in the `work-on-issue` and `address-review` skills, the two that run `npm run verify` for a pull request ([0018](0018-rules-for-some-tasks-in-skills.md)).

We decided against:

- **Retrying failed tests on every run (`retries` in `playwright.config.ts`).** The error would be kept, but `npm run verify` would pass with a flaky test, and an agent reading only the last lines could miss it. #51 plans retries on CI only.
- **A report file that a new run doesn't overwrite.** It adds files to clean up, for a case the rule already covers.
- **The rule in `AGENTS.md`.** Only work for a pull request leads to a friction report, and the two skills cover that work.

## Consequences

- The next time a flaky test fails, its error is on GitHub, where `report-friction` and the issue for it can use it.
- It works only if the agent follows the rule. Nothing checks it.
- Failures on CI still lose their trace when the machine shuts down, until #51 saves `test-results/` there.

**Revisit if:** a flaky test's error is lost again despite the rule (then make the test runner keep it), or #51 lands and covers local runs too.
