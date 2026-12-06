import { defineConfig } from "@playwright/test";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://127.0.0.1:3099",
    launchOptions: {
      executablePath: CHROME_PATH,
    },
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: "npm run start -- -p 3099 -H 127.0.0.1",
    url: "http://127.0.0.1:3099/api/health",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
