import { defineConfig } from '@playwright/test'

const browser = process.env.PLAYWRIGHT_BROWSER
const browserName = browser === 'firefox' || browser === 'webkit' ? browser : 'chromium'

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    browserName,
    baseURL: 'http://127.0.0.1:4173/security-playground/',
    launchOptions: browserName === 'chromium' && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --strictPort --bypass-lock', url: 'http://127.0.0.1:4173/security-playground/' },
})
