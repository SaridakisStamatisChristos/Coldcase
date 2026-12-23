import { defineConfig, devices } from '@playwright/test';

const executablePath = process.env.CHROMIUM_PATH;
const launchOptions = {
  args: ['--autoplay-policy=no-user-gesture-required'],
  ...(executablePath ? { executablePath } : {}),
};

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4174', launchOptions },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions } },
    { name: 'phone', use: { ...devices['Pixel 7'], launchOptions } },
  ],
  webServer: { command: 'npm run preview -- --port 4174 --strictPort', port: 4174, reuseExistingServer: true },
});
