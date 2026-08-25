import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";
const storageState = process.env.E2E_STORAGE_STATE;

if (process.env.E2E_RUN !== "true") {
  throw new Error(
    "Authenticated E2E is opt-in. Set E2E_RUN=true and provide E2E_STORAGE_STATE for an authenticated synthetic test session."
  );
}
if (!storageState) {
  throw new Error(
    "E2E_RUN=true requires E2E_STORAGE_STATE pointing to an authenticated synthetic test-session state file."
  );
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["json", { outputFile: "test-results/e2e.json" }]],
  use: {
    baseURL,
    storageState: storageState ?? undefined,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "pnpm dev --host 127.0.0.1",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
