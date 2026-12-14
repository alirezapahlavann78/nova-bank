// Capture only a REAL UI login. No token injection, mocking or guard bypass.
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const readline = require('node:readline/promises');
(async () => {
  fs.mkdirSync('artifacts', { recursive: true });
  const browser = await chromium.launch({ channel: process.env.NOVA_BROWSER || 'msedge', headless: false });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(process.env.NOVA_WEB_URL || 'http://localhost:8081');
    const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
    await prompt.question('Log in with your legitimate local test account in the browser. Once /home loads, press Enter here. ');
    prompt.close();
    if (new URL(page.url()).pathname !== '/home') throw new Error('Expected /home after real login; no session saved.');
    await context.storageState({ path: 'artifacts/session.json' });
    console.log('Session saved locally. Treat artifacts as sensitive; never commit them.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
