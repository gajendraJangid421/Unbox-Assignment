import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./src/features",
  fullyParallel: false,
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], browserName: "chromium" }
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"], browserName: "firefox" }
    }
  ]
});
