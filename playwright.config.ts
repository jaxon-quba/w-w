import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

/**
 * Browser tests. They run against a production build served by Node
 * (`npm run build:e2e`), with the backend webhook pointed at a small local
 * server that records what it receives. No test sends an email, charges a
 * card or talks to a real gateway.
 */
const PORT = 4173
const BACKEND_PORT = 4010

// Use an installed Chrome when there is one (as on the development machines);
// otherwise Playwright's own Chromium (as in CI, after `playwright install`).
const systemChrome = ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome'].find(path => existsSync(path))

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  timeout: 45_000,
  expect: { timeout: 8_000 },

  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath: systemChrome,
      // Software WebGL, so the hero scene runs the same everywhere.
      args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
    },
  },

  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],

  webServer: [
    {
      command: 'node tests/e2e/support/mock-backend.mjs',
      url: `http://127.0.0.1:${BACKEND_PORT}/health`,
      reuseExistingServer: !process.env.CI,
      env: { PORT: String(BACKEND_PORT) },
    },
    {
      command: 'node .output/server/index.mjs',
      url: `http://127.0.0.1:${PORT}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        PORT: String(PORT),
        HOST: '127.0.0.1',
        BACKEND_WEBHOOK_URL: `http://127.0.0.1:${BACKEND_PORT}/hooks/inquiries`,
        BACKEND_WEBHOOK_SECRET: 'e2e-webhook-secret',
      },
    },
  ],
})
