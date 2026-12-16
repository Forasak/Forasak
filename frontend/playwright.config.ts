import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.FORASAK_E2E_BASE_URL ?? "http://localhost:5173";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    channel: process.env.FORASAK_BROWSER_CHANNEL ?? "msedge",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: process.env.FORASAK_E2E_MANAGED_SERVER === "1"
    ? { command: "npm run dev -- --host 127.0.0.1 --port 5173", url: baseURL, reuseExistingServer: !process.env.CI, timeout: 60_000 }
    : undefined,
});
