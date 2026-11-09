// Playwright config for Python Daily.
// The app is plain static files, so a tiny static server is all we need:
// Python's built-in http.server serves the project folder (one level up).
const { defineConfig, devices } = require("@playwright/test");

const PORT = 4173;

module.exports = defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.js/,
  timeout: 30_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure", // open test-results/…/trace.zip with `npx playwright show-trace` to replay a failure
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    // Phone run: only tests tagged @mobile (layout checks), to keep the suite fast.
    { name: "phone", use: { ...devices["iPhone 13"], browserName: "chromium" }, grep: /@mobile/ },
  ],
  webServer: {
    command: `${process.env.PYTHON || "python3"} -m http.server ${PORT} --directory ..`,
    url: `http://localhost:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI,
    stdout: "ignore",
    stderr: "ignore", // http.server logs every request to stderr
  },
});
