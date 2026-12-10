// Playwright config for the BookNest final project.
// Run from the project folder:
//   npm run test:final                          all projects
//   npm run test:final -- --project=chrome      UI tests in Chrome only
//   npm run test:final -- --project=api         API tests only
//   npm run test:final -- --shard=1/2           first half (then --shard=2/2)
import { defineConfig, devices } from "@playwright/test";

const PORT = 3003;
// BASE_URL=https://staging.example.com points the suite at another server.
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  timeout: 30_000, // ms: at most 30 s per test
  expect: { timeout: 5_000 }, // ms: a web-first check waits at most 5 s
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["list"],
  ],
  outputDir: "test-results",

  use: {
    baseURL: BASE_URL,
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },

  // Starts BookNest before the tests. Skipped when BASE_URL points to another server.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "node app/server.mjs",
        url: `${BASE_URL}/api/health`,
        reuseExistingServer: !process.env.CI,
        env: { PORT: String(PORT) },
      },

  projects: [
    // API tests need no browser, so they run once.
    { name: "api", testDir: "./tests/api" },

    {
      name: "chrome",
      testDir: "./tests/ui",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      testDir: "./tests/ui",
      use: { ...devices["Desktop Firefox"] },
    },
  ],
});
