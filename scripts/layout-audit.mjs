/** Layout audit: checks for clipped text and overlapping key controls across viewports. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const PORT = 4179;
const APP_URL = `http://127.0.0.1:${PORT}/`;
const CHROME = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
  'ms-playwright', 'chromium-1260', 'chrome-win64', 'chrome.exe');
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(APP_URL)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('server failed');
}

const audit = async (page, label) => {
  const issues = await page.evaluate(() => {
    const out = [];
    const docW = document.documentElement.clientWidth;
    // Key visible elements must stay inside the viewport horizontally
    document.querySelectorAll('h1, h2, h3, .btn, .password-field, .audio-dock__bar, .bouquet-scene, .card-3d, .proposal-letter').forEach((el) => {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || el.getAttribute('aria-hidden') === 'true' || el.classList.contains('visually-hidden')) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (r.left < -2 || r.right > docW + 2) {
        out.push(`horizontal clip: ${el.className || el.tagName} [${Math.round(r.left)}, ${Math.round(r.right)}] vs ${docW}`);
      }
      // Non-scrollable text elements should not be vertically clipped
      if (s.overflowY !== 'auto' && s.overflowY !== 'scroll' && el.scrollHeight > el.clientHeight + 4 && r.height > 0) {
        out.push(`vertical clip: ${el.className || el.tagName} scrollH=${el.scrollHeight} clientH=${el.clientHeight}`);
      }
    });
    return out;
  });
  issues.forEach((i) => console.log(`  ${label}: ${i}`));
  return issues.length;
};

async function run() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bws-audit-'));
  const imgs = [1, 2].map((i) => {
    const p = path.join(tmp, `img-${i}.png`);
    fs.writeFileSync(p, Buffer.from(PNG, 'base64'));
    return p;
  });
  const server = spawn('npm.cmd', ['run', 'preview', '--', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT, stdio: 'ignore', shell: true, env: process.env,
  });
  let browser;
  let total = 0;
  try {
    await waitForServer();
    browser = await chromium.launch({ executablePath: CHROME, headless: true });
    for (const w of [320, 390, 768, 1366, 1920]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.btn-unlock');
      total += await audit(page, `${w}px unlock`);

      await page.getByLabel('Secret password').fill('bhoj');
      await page.getByRole('button', { name: /UNLOCK MY SURPRISE/ }).click();
      await page.waitForSelector('.btn-yes', { timeout: 10000 });
      await page.getByRole('button', { name: /YES, LET'S GO/ }).click();
      await page.waitForSelector('.stage--birthday', { timeout: 10000 });
      total += await audit(page, `${w}px card-front`);
      await page.getByRole('button', { name: /BLOW THE CANDLE/ }).click();
      await page.waitForSelector('.birthday-card-wrap.is-flipped', { timeout: 6000 });
      await page.waitForTimeout(1200);
      total += await audit(page, `${w}px card-back`);

      await page.getByRole('button', { name: /Continue Our Story/ }).click();
      await page.waitForSelector('.reels-track, .gallery-empty', { timeout: 12000 });
      await page.locator('input[type="file"]').setInputFiles(imgs);
      total += await audit(page, `${w}px memories`);

      await page.getByRole('button', { name: /ONE MORE SURPRISE, BABE/ }).click();
      await page.getByRole('button', { name: /OPEN MY QUESTION/ }).click();
      await page.waitForSelector('.proposal-title', { timeout: 6000 });
      total += await audit(page, `${w}px proposal`);
      await ctx.close();
    }
    console.log(total === 0 ? 'LAYOUT AUDIT: 0 issues' : `LAYOUT AUDIT: ${total} issues`);
    if (total) process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
run().catch((e) => { console.error(e); process.exitCode = 1; });
