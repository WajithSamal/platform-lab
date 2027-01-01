
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Location of E2E test files
  testDir: './tests',

  // Run independent tests in parallel
  fullyParallel: true,

  // CI-specific safeguards
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // Test reporters
  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  // Shared settings for all tests
  use: {
    // Local frontend by default; override in CI or other environments
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',

    // Capture useful debugging information
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // Browser configurations
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
