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
  const html = await (await request.get("/")).text();
  // A production build adds a hash to each code file's name
  // (webpack-1a2b3c.js). Dev mode doesn't.
  const isDevServer = html.includes("/_next/static/chunks/webpack.js");
  expect(isDevServer).toBe(!process.env.TEST_PRODUCTION_BUILD);
});
