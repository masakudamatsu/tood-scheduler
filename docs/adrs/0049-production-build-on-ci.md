# 0049: CI tests a production build, and your computer tests `next dev`

- **Status:** accepted
- **Date:** 2026-12-14

## Context

The tests always ran against `next dev`, on your computer and on CI. Nothing tested a production build, which is what users get. The Vercel preview catches a build that breaks, but runs no tests. A production build differs from `next dev`: pages are built ahead of time, the code is minified (shrunk), and timing differs. Dev mode also builds each page the first time it's asked for, which was the suspected cause of the PR #50 failure (#51).

`next dev` still has its own uses. It starts at once after a code change, while a production build has to be made again each time. And it finds some bugs a production build hides: React's Strict Mode runs effects twice, and dev mode shows warnings.

## Decision

When `TEST_PRODUCTION_BUILD` is set, [playwright.config.ts](../../playwright.config.ts) starts the app with `next build && next start`. Otherwise it uses `next dev`. [ci.yml](../../.github/workflows/ci.yml) sets the variable, so CI tests the production build and your computer tests the dev server. Between them, both get tested.

Both use the `.next-test` build folder. `next build` adds its build folder to `include` in `tsconfig.json`, so a new folder name would change that file on every run.

To reproduce a failure that shows only on CI, run `TEST_PRODUCTION_BUILD=1 npm run verify` (in the README's section on tests).

This doesn't change [0032](0032-test-in-chrome-and-iphone-webkit.md) or [0048](0048-keep-ci-traces-of-failed-tests.md). Every test still runs in both browsers, and a failed test still runs once more, in both places. Those records turned down running *different tests* or *different retries* on CI, so that an agent doesn't call a task done and only then find out it isn't. Here the tests and retries are the same. Only the server differs, and one variable makes your computer test what CI tests.

We decided against:

- **A production build everywhere.** The build has to be made again after every code change. Agents run `npm run verify` several times per task, and dev mode's own checks would be lost.
- **`next dev` everywhere**, as before. No test would run against what users get.
- **A separate build folder for the production build.** It would change `tsconfig.json` on every run.

## Consequences

- A test can fail only on CI. CI keeps its trace ([0048](0048-keep-ci-traces-of-failed-tests.md)), and setting the variable reproduces it on your computer.
- On Masa's Mac, `npm run verify` with the production build took about 45 seconds in all. Playwright reported about 36 seconds for the tests, against about 56 seconds with `next dev`: the build takes time, but each test runs faster.
- On your computer, a server already running on port 3100 is used instead of a new one. To test a production build, stop it first.

**Revisit if:** a test often fails in only one of the two modes, or the build makes CI too slow.
