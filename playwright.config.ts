import { defineConfig } from '@playwright/test';

// The journey runs against the container. Start it first with: npm run docker:start
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
    channel: 'chrome', // the Chrome that is already installed
    trace: 'retain-on-failure',
  },
});
