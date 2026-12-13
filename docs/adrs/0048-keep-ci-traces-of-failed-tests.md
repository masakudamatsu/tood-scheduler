# 0048: A failed test runs once more, CI keeps its trace, and a flaky one is reported as friction

- **Status:** accepted
- **Date:** 2026-12-11

## Context

Since [0047](0047-retry-failed-tests-once.md), a failed test runs once more. If it passes then, it's *flaky*, and the agent names it on the pull request when its own run on Masa's computer shows one. Two cases still slipped through ([#122](https://github.com/masakudamatsu/tood-scheduler/issues/122)):

- **A test that's flaky only on CI.** The run shows as passed. The CI log says "1 flaky" and prints the error, but no skill read CI logs: `report-friction` only saw from `gh run list` whether a run passed or failed.
- **A test that fails both tries on CI but passes on Masa's computer.** It blocks the pull request, and its trace (a recording of the test) was gone when the CI machine shut down. That happened on PR #50, where the cause was never found, and in #94, where it had to be worked out from screenshots in the CI log. All the #94 failures came from WebKit on CI, which runs on Linux on a slower machine than Masa's.

## Decision

- **A failed test runs once more**, on your computer and on CI (`retries: 1` in [playwright.config.ts](../../playwright.config.ts)), as 0047 decided. If it passes the second time, the run passes, and the output says "flaky" with the test's name. The first try's error is printed above that, and its trace stays in `test-results/`.
- **CI keeps the trace.** After `npm run verify`, [ci.yml](../../.github/workflows/ci.yml) uploads each `trace.zip` and `error-context.md` under `test-results/` as a file named `test-traces` that you can download from the run. It does this whether the run failed or passed, because a flaky test leaves these files in a run that passes. A clean run leaves none, so it uploads nothing. GitHub keeps the file for 90 days.
- **The agent names a flaky test on the pull request** when its own run shows one: its name and the first lines of its error, in the Testing section or in its reply after a review. The rule is in the `work-on-issue` and `address-review` skills ([0018](0018-rules-for-some-tasks-in-skills.md)).
- **`report-friction` reads the CI logs.** For every CI run on the branch, including runs that passed, it reads the log for flaky and failed tests. It reports each one as friction with the test's name and the first lines of its error, and mentions the `test-traces` file if the run has one ([0044](0044-report-friction-after-the-merge.md)). It still reads the pull request too, for flaky tests the agent saw on Masa's computer.

We decided against:

- **Uploading only when the run fails (`if: failure()`).** It misses a test that's flaky only on CI, because the run passes.
- **Uploading all of `test-results/`.** It adds files that don't help, and a clean run would still upload something.
- **No retries, with agents copying the error and trace before running the tests again.** It keeps the error, but every flaky failure still costs a full run and the agent's time (from 0047).
- **Retries on CI only.** `npm run verify` would then act differently on CI and on your computer (from 0047).
- **More than one retry.** A test that fails twice in a row is more likely broken than flaky (from 0047).

## Consequences

- A flaky test costs about 10 seconds, not a full run and the agent's time. A test that fails both times still fails the run.
- A flaky test on CI gets reported even when nobody looks at the run, and whoever fixes it can open its trace with `npx playwright show-trace`.
- `report-friction` takes longer: it reads one log per CI run on the branch.
- A flaky test on Masa's computer is still reported only if the agent writes it on the pull request. Nothing checks that it does.

**Revisit if:** flaky tests pile up without getting fixed, a bug that shows only now and then gets past a retry, a flaky test fails both times often enough to block pull requests, or the uploaded traces turn out not to help find the cause.
