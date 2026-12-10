import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4174';
const outDir = 'node_modules/.cache/sum-game-e2e';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL, browserName: 'chromium' },
  webServer: {
    command:
      `npm run build -- --mode mock --outDir ${outDir} && ` +
      `npm run preview -- --mode mock --outDir ${outDir} --host 127.0.0.1 --port 4174 --strictPort`,
    url: baseURL,
    stdout: 'pipe',
    env: { MOCK_SCENARIO: 'normal', VITE_API_BASE_URL: '/mock-api' },
  },
});
