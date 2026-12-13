import { test, expect } from "@playwright/test";

// The tests run against a production build when TEST_PRODUCTION_BUILD is set
// (as on CI), and against `next dev` otherwise.
// Why: docs/adrs/0049-production-build-on-ci.md
// It checks the server, not a browser, so it runs once, not once per browser.

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "No browser needed");
});

test("the tests run against a production build only when TEST_PRODUCTION_BUILD is set", async ({
  request,
}) => {
  const response = await request.get("/");
  // A production build makes the page ahead of time, and says so with this
  // header (sometimes twice). `next dev` makes it when it's asked for, and
  // doesn't send it.
  const isPrebuilt = response
    .headersArray()
    .some((h) => h.name.toLowerCase() === "x-nextjs-prerender" && h.value === "1");
  expect(isPrebuilt).toBe(!!process.env.TEST_PRODUCTION_BUILD);
});
