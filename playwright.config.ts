import { defineConfig, devices } from "@playwright/test";

// Playwright itself does not load Next.js' .env.local automatically.
// Load local E2E credentials for the optional authenticated checks.
process.loadEnvFile?.(".env.local");
const e2eOverrides = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.E2E_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.E2E_SUPABASE_PUBLISHABLE_KEY,
  E2E_USER_EMAIL: process.env.E2E_USER_EMAIL,
  E2E_USER_PASSWORD: process.env.E2E_USER_PASSWORD,
  E2E_ADMIN_EMAIL: process.env.E2E_ADMIN_EMAIL,
  E2E_ADMIN_PASSWORD: process.env.E2E_ADMIN_PASSWORD,
};
const e2ePort = process.env.E2E_PORT ?? "3101";
for (const [key, value] of Object.entries(e2eOverrides)) {
  if (value) process.env[key] = value;
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://127.0.0.1:${e2ePort}`,
    trace: "retain-on-failure",
    launchOptions: {
      executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm.cmd run start -- -p ${e2ePort}`,
    url: `http://127.0.0.1:${e2ePort}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
