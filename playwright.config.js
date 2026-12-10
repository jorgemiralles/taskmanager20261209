const { defineConfig, devices } = require("@playwright/test");
const { defineBddConfig } = require("playwright-bdd");

// Generates Playwright tests from the Gherkin specs in specs/ (output in .features-gen/).
const testDir = defineBddConfig({
  features: "specs/**/*.feature",
  steps: "tests/steps/**/*.js",
});

module.exports = defineConfig({
  testDir,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
});
