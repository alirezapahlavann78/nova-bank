const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './specs', timeout: 60000, retries: 0, workers: 1,
  outputDir: './artifacts/results',
  reporter: [['list'], ['html', { outputFolder: './artifacts/report', open: 'never' }]],
  use: {
    baseURL: process.env.NOVA_WEB_URL || 'http://localhost:8081',
    channel: process.env.NOVA_BROWSER || 'msedge',
    headless: process.env.NOVA_HEADED !== '1',
    storageState: process.env.NOVA_AUTH_STATE || './artifacts/session.json',
    screenshot: 'only-on-failure', trace: 'off',
  },
  projects: [
    { name: '390x844', use: { viewport: { width: 390, height: 844 } } },
    { name: '430x932', use: { viewport: { width: 430, height: 932 } } },
  ],
});
