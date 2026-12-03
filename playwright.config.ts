import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4174';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL, browserName: 'chromium' },
  webServer: {
    command: 'npm run dev:mock -- --host 127.0.0.1 --port 4174 --strictPort',
    url: baseURL,
    env: { MOCK_SCENARIO: 'normal', VITE_API_BASE_URL: '/mock-api' },
  },
});
