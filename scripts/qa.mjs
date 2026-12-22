/**
 * End-to-end QA for A Little World of Us.
 * Runs against the production build via `vite preview` using cached Playwright Chromium.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const PORT = 4177;
const APP_URL = `http://127.0.0.1:${PORT}/`;
const CHROME = path.join(
  process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
  'ms-playwright',
  'chromium-1260',
  'chrome-win64',
  'chrome.exe',
);

const log = (ok, msg) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`);
const results = [];
const check = (cond, msg) => {
  results.push({ ok: Boolean(cond), msg });
  log(cond, msg);
};

async function waitForServer(url, tries = 60) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch { /* not ready */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Preview server did not start');
}

// Minimal valid 1x1 PNG (rose-tinted) for upload tests
const PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';

async function run() {
  const server = spawn('npm.cmd', ['run', 'preview', '--', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    stdio: 'ignore',
    shell: true,
    env: process.env,
  });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bws-qa-'));
  const testImages = [1, 2, 3].map((i) => {
    const p = path.join(tmpDir, `memory-${i}.png`);
    fs.writeFileSync(p, Buffer.from(PNG_BASE64, 'base64'));
    return p;
  });

  let browser;
  try {
    await waitForServer(APP_URL);
    browser = await chromium.launch({ executablePath: CHROME, headless: true });
    const errors = [];
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-US' });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()} @ ${m.location().url}`); });
    page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()} (${r.failure()?.errorText})`));
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`http ${r.status()}: ${r.url()}`); });

    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    check(await page.getByText('A Little Surprise For You').isVisible(), 'Unlock screen visible first');
    check(!(await page.getByText('bhoj', { exact: true }).count()), 'Secret password never displayed');

    // Wrong password
    await page.getByLabel('Secret password').fill('wrong');
    await page.getByRole('button', { name: /UNLOCK MY SURPRISE/ }).click();
    check(
      await page.getByText('Hmm... try our little secret again, babe ❤️').isVisible(),
      'Incorrect password message shown',
    );
    check(
      await page.locator('.password-field.is-error').count() === 1,
      'Shake error state applied to input',
    );

    // Correct case-insensitive password
    await page.getByLabel('Secret password').fill('Bhoj');
    await page.getByRole('button', { name: /UNLOCK MY SURPRISE/ }).click();
    check(await page.locator('.heart-lock.is-unlocked').count() === 1, 'Unlock animation triggered');
    await page.waitForSelector('.stage--bouquet', { timeout: 10000 });
    check(true, 'Password Bhoj accepted (case-insensitive) → bouquet stage');

    // Audio controls visible and functional
    check(await page.locator('.audio-dock').isVisible(), 'Audio controls visible on bouquet stage');
    check(await page.locator('.progress-dot.is-active').count() === 1, 'Progress indicator active');

    // Bouquet + YES/NO
    await page.waitForSelector('.btn-yes', { timeout: 10000 });
    check(await page.locator('.bouquet-svg').isVisible(), 'Bouquet illustration rendered');
    const noBtn = page.locator('.btn-no');
    const pos0 = await noBtn.boundingBox();
    for (let i = 0; i < 3; i++) {
      await noBtn.hover({ force: true });
      await page.waitForTimeout(450);
    }
    const pos1 = await noBtn.boundingBox();
    check(Math.hypot(pos1.x - pos0.x, pos1.y - pos0.y) > 30, 'NO button escapes on hover');
    check(
      await page.getByText('You know the answer is YES!').isVisible() ||
        await page.getByText('Nice try! ❤️').isVisible() ||
        await page.getByText('Are you sure, babe? 🥺').isVisible(),
      'Playful message changed after NO attempts',
    );
    const yesTransform = await page.locator('.btn-yes').evaluate((el) => getComputedStyle(el).transform);
    check(yesTransform !== 'none', 'YES button grew progressively');

    await page.locator('.btn-yes').click();
    await page.waitForSelector('.stage--birthday', { timeout: 10000 });
    check(true, 'YES navigates to birthday card');

    // Birthday card
    check(await page.getByText('Make a Wish, My Love').isVisible(), 'Card front visible');
    await page.getByRole('button', { name: /BLOW THE CANDLE/ }).click();
    check(await page.locator('.candle-smoke').count() === 1, 'Candle flame extinguished with smoke');
    await page.waitForSelector('.birthday-card-wrap.is-flipped', { timeout: 6000 });
    check(true, 'Card flipped in 3D');
    const firstPara = 'Aaja timro special day ho';
    const lastPara = 'Happy Birthday once again, my beautiful girl. ❤️🌹';
    const letterText = await page.locator('.card-letter').innerText();
    check(letterText.includes(firstPara) && letterText.includes(lastPara), 'Complete Roman Nepali message present');
    check((await page.locator('.letter-body p').count()) === 9, 'All 9 message paragraphs intact');
    await page.getByRole('button', { name: /Continue Our Story/ }).click();
    await page.waitForSelector('.stage--memories', { timeout: 10000 });
    check(true, 'Continue navigates to memories');

    // Memories: rain → gallery → upload → lightbox
    check(await page.locator('.photo-rain').count() <= 1, 'Photo rain stage initialised');
    await page.waitForSelector('.reels-track, .gallery-empty', { timeout: 12000 });
    check(true, 'Photo rain completes and gallery assembles');
    await page.locator('input[type="file"]').setInputFiles(testImages);
    check((await page.locator('.reel-card').count()) === 3, 'Multiple photo upload works');
    await page.locator('.reel-card').first().click();
    check(await page.locator('.lightbox').isVisible(), 'Lightbox opens');
    await page.getByRole('button', { name: 'Next photo' }).click();
    check((await page.locator('.lightbox__counter').innerText()).includes('2 / 3'), 'Lightbox next navigation works');
    await page.keyboard.press('Escape');
    await page.waitForSelector('.lightbox', { state: 'detached', timeout: 5000 });
    check((await page.locator('.lightbox').count()) === 0, 'Lightbox close works');

    // Audio toggles
    const bChip = page.locator('.audio-chip').first();
    const mChip = page.locator('.audio-chip').nth(1);
    const bOn = await bChip.getAttribute('aria-pressed');
    await bChip.click();
    check((await bChip.getAttribute('aria-pressed')) !== bOn, 'Birthday sound toggle works');
    await bChip.click();
    const mOn = await mChip.getAttribute('aria-pressed');
    await mChip.click();
    check((await mChip.getAttribute('aria-pressed')) !== mOn, 'Background music toggle works');
    await mChip.click();

    await page.getByRole('button', { name: /ONE MORE SURPRISE, BABE/ }).click();
    await page.waitForSelector('.stage--proposal', { timeout: 10000 });
    check(await page.getByText('Before this little journey ends').isVisible(), 'Proposal popup visible');
    await page.getByRole('button', { name: /OPEN MY QUESTION/ }).click();
    await page.waitForSelector('.proposal-title', { timeout: 6000 });
    check(
      await page.getByText('Will You Keep Choosing Us').isVisible(),
      'Proposal revealed after opening question',
    );
    check((await page.locator('.proposal-letter p').count()) === 5, 'All 5 proposal paragraphs intact');
    await page.getByRole('button', { name: /LET ME THINK/ }).click();
    check(
      await page.getByText('Take your time, babe. But you already know how much I love you. 🥺❤️').isVisible(),
      'LET ME THINK response shown without forcing answer',
    );
    await page.getByRole('button', { name: /ALWAYS, MY LOVE/ }).click();
    await page.waitForSelector('.proposal-response--yes', { timeout: 6000 });
    check(
      await page.getByText("Here's to us, to our love, and to all the beautiful moments still waiting for us. ❤️").isVisible(),
      'ALWAYS celebration message shown',
    );
    check(await page.locator('.explosion-layer').count() === 1, 'Full-screen heart explosion triggered');

    // Responsive overflow checks across all specified widths
    for (const w of [320, 360, 390, 430, 768, 1024, 1366, 1920]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(120);
      const overflow = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      check(overflow.doc <= 1 && overflow.body <= 1, `No horizontal overflow at ${w}px (proposal celebration)`);
    }

    // Reload at each width on unlock screen & check controls fit
    for (const w of [320, 360, 390, 430, 768, 1024, 1366, 1920]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.btn-unlock');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const dock = await page.locator('.audio-dock__bar').boundingBox();
      check(overflow <= 1 && dock && dock.x >= 0 && dock.x + dock.width <= w + 1, `Unlock + audio dock fit at ${w}px`);
    }

    check(errors.length === 0, `No console/page errors (${errors.length})`);
    if (errors.length) console.log(errors.join('\n'));

    const failed = results.filter((r) => !r.ok);
    console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
    if (failed.length) process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
