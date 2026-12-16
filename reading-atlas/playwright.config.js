const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  fullyParallel: true,
  reporter: 'list',
  use: { viewport: { width: 1360, height: 900 }, timezoneId: 'America/New_York' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
