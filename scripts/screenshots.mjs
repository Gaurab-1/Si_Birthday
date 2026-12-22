/** Visual QA: captures each stage at mobile (390px) and desktop (1366px). */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const PORT = 4178;
const APP_URL = `http://127.0.0.1:${PORT}/`;
const OUT = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'Temp', 'opencode', 'screenshots');
const CHROME = path.join(
  process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
  'ms-playwright', 'chromium-1260', 'chrome-win64', 'chrome.exe',
);
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(APP_URL)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('server failed');
}

async function run() {
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bws-shot-'));
  const imgs = [1, 2].map((i) => {
    const p = path.join(tmp, `img-${i}.png`);
    fs.writeFileSync(p, Buffer.from(PNG, 'base64'));
    return p;
  });
  const server = spawn('npm.cmd', ['run', 'preview', '--', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT, stdio: 'ignore', shell: true, env: process.env,
  });
  let browser;
  try {
    await waitForServer();
    browser = await chromium.launch({ executablePath: CHROME, headless: true });
    for (const [label, width, height] of [['mobile', 390, 844], ['desktop', 1366, 900]]) {
      const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      await page.goto(APP_URL, { waitUntil: 'networkidle' });
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(OUT, `${label}-1-unlock.png`), fullPage: true });

      await page.getByLabel('Secret password').fill('bhoj');
      await page.getByRole('button', { name: /UNLOCK MY SURPRISE/ }).click();
      await page.waitForSelector('.btn-yes', { timeout: 10000 });
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(OUT, `${label}-2-bouquet.png`), fullPage: true });

      await page.locator('.btn-yes').click();
      await page.waitForSelector('.stage--birthday', { timeout: 10000 });
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(OUT, `${label}-3-card-front.png`), fullPage: true });
      await page.getByRole('button', { name: /BLOW THE CANDLE/ }).click();
      await page.waitForSelector('.birthday-card-wrap.is-flipped', { timeout: 6000 });
      await page.waitForTimeout(1400);
      await page.screenshot({ path: path.join(OUT, `${label}-4-card-back.png`), fullPage: true });

      await page.getByRole('button', { name: /Continue Our Story/ }).click();
      await page.waitForSelector('.reels-track, .gallery-empty', { timeout: 12000 });
      await page.locator('input[type="file"]').setInputFiles(imgs);
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(OUT, `${label}-5-memories.png`), fullPage: true });

      await page.getByRole('button', { name: /ONE MORE SURPRISE, BABE/ }).click();
      await page.waitForSelector('.stage--proposal', { timeout: 10000 });
      await page.getByRole('button', { name: /OPEN MY QUESTION/ }).click();
      await page.waitForSelector('.proposal-title', { timeout: 6000 });
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(OUT, `${label}-6-proposal.png`), fullPage: true });

      await ctx.close();
    }
    console.log('Screenshots saved to', OUT);
  } finally {
    if (browser) await browser.close();
    server.kill();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
run().catch((e) => { console.error(e); process.exitCode = 1; });
