import {defineConfig, devices} from '@playwright/test';

const baseURL = 'http://localhost:3100';

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './.cache/playwright/results',
  // the tests share one server and database
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { outputFolder: '.cache/playwright/report', open: 'never' }]] : 'list',
  use: { baseURL, serviceWorkers: 'block', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // needs a build: npm run bundle
  webServer: {
    command: 'node --no-warnings tests/e2e/start-server.mts',
    url: `${baseURL}/api/organisations`,
    reuseExistingServer: false,
  },
});
