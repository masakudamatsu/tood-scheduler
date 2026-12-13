# 0047: A failed test runs once more, and a flaky one is named on the pull request

- **Status:** superseded by [0048](0048-keep-ci-traces-of-failed-tests.md)
- **Date:** 2026-12-11

## Context

A test that fails now and then (a *flaky* test) cost time in most recent pull requests. The test "a second tap or key press doesn't throw the changes away" (#116) failed in about 3 of the 8 or so full runs in #113, #117 and #120. Each time, the agent ran the whole suite again (about 50 seconds) and spent a few minutes checking that its change wasn't the cause. That cost comes back on every pull request until the test is fixed.

Its error was also lost twice, so the cause of #116 stayed unknown. The agent read only the last lines of the output, then ran the tests again, and each run deletes `test-results/`, where the trace (a recording of the test) is kept.

Fixing a flaky test costs time once. Running a failed test again costs about 10 seconds each time. Measured in time alone, a retry always wins. But a flaky test sometimes points to a real bug that also shows only now and then, such as #116, which is about not losing what the user typed. A retry hides it unless someone notices.

## Decision

A failed test runs once more (`retries: 1` in [playwright.config.ts](../../playwright.config.ts)), on your computer and on CI, since both run `npm run verify` ([0032](0032-test-in-chrome-and-iphone-webkit.md)). If it passes the second time, the run passes, and the last lines of the output say "flaky" with the test's name. The first try's error is printed above that, and its trace stays in `test-results/`.

When the output says a test is flaky, the agent writes its name and the first lines of its error on the pull request: in the Testing section, or in its reply after a review. The rule is in the `work-on-issue` and `address-review` skills ([0018](0018-rules-for-some-tasks-in-skills.md)). `report-friction` reads both, so a flaky test is reported as friction with its error, and one that keeps coming back gets fixed ([0044](0044-report-friction-after-the-merge.md)).

We decided against:

- **No retries, with agents copying the error and trace out of `test-results/` before running the tests again.** It was the first version of this record. It keeps the error, but every flaky failure still costs a full run and the agent's time.
- **Only fixing flaky tests.** Fixing one takes about 30 to 90 minutes, and a new one can turn up at any time. Each one would still cost time on every pull request until it's fixed.
- **More than one retry.** A test that fails twice in a row is more likely broken than flaky.
- **Retries on CI only, as #51 first planned.** `npm run verify` would then act differently on CI and on your computer.

## Consequences

- A flaky test costs about 10 seconds, not a full run and the agent's time.
- A test that fails both times still fails the run, so a broken test can't get through.
- A flaky test passes quietly unless the agent reads the "flaky" line and writes it on the pull request. Nothing checks that it does.
- On CI, the trace is still lost when the machine shuts down, until #51 saves `test-results/` there.

**Revisit if:** flaky tests pile up without getting fixed, a bug that shows only now and then gets past a retry, or a flaky test fails both times often enough to block pull requests.
