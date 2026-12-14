// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const { env } = require('./utils/env');

module.exports = defineConfig({
  testDir: './tests',
  globalSetup: require.resolve('./utils/global-setup'),
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results', detail: true }],
  ],

  use: {
    baseURL: env.baseUrl,
    testIdAttribute: 'data-test',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
  },

  projects: [
    // API tests: no browser needed
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.apiUrl },
    },
    // Passive security checks (headers, CORS, auth)
    {
      name: 'security',
      testDir: './tests/security',
      use: { baseURL: env.apiUrl },
    },
    // UI + E2E tests: cross-browser
    {
      name: 'chromium',
      testMatch: /(ui|e2e)\/.*\.spec\.js/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testMatch: /(ui|e2e)\/.*\.spec\.js/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testMatch: /(ui|e2e)\/.*\.spec\.js/,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile-chrome',
      testMatch: /ui\/.*\.spec\.js/,
      grep: /@mobile/,
      use: { ...devices['Pixel 7'] },
    },
  ],
});
