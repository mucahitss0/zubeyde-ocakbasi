import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90000,
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        headless: true,
        channel: "chromium",
      },
    },
    {
      name: "mobile",
      use: {
        ...devices["Pixel 7"],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        headless: true,
        channel: "chromium",
      },
    },
  ],
  use: {
    baseURL: "http://127.0.0.1:3299",
    headless: true,
    channel: "chromium",
  },
  webServer: {
    command: "npm run start -- -p 3299",
    url: "http://127.0.0.1:3299",
    reuseExistingServer: true,
    timeout: 60000,
  },
});
