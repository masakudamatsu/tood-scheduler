import { defineConfig, devices } from "@playwright/test";

// Tests run the app in "local mode" (data kept in the browser), so they
// don't need Supabase and never touch your real tasks.
const PORT = 3100;

// CI sets TEST_PRODUCTION_BUILD to test the build users get. Your computer
// uses `next dev` unless you set it too (docs/adrs/0049).
const PRODUCTION_BUILD = !!process.env.TEST_PRODUCTION_BUILD;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  // A failed test runs once more. If it passes then, the output calls it
  // "flaky" and keeps the first try's error and trace (docs/adrs/0048).
  retries: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        // Optional: point at an already-installed Chromium instead of downloading one.
        // Set here, not above, so WebKit doesn't try to start from it.
        launchOptions: process.env.PW_CHROMIUM_PATH
          ? { executablePath: process.env.PW_CHROMIUM_PATH }
          : {},
      },
    },
    // Safari on Masa's phone. Why these two: docs/adrs/0032-test-in-chrome-and-iphone-webkit.md
    { name: "iphone", use: { ...devices["iPhone SE (3rd gen)"] } },
  ],
  webServer: {
    command: PRODUCTION_BUILD
      ? `npx next build && npx next start -p ${PORT}`
      : `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      // `next build` writes this into the code, so the build needs it too.
      NEXT_PUBLIC_USE_LOCAL_STORE: "1",
      // The same folder for both, because `next build` adds its folder to
      // tsconfig.json, and a new name would change that file.
      NEXT_DIST_DIR: ".next-test",
    },
  },
});
