// A viewport-sized screenshot (not the whole page), for looking closely at one part of a screen.
//   node crop.mjs <out.png> <width> <height> <dark|light> <url> [scrollY] [selector to click first]
import { createRequire } from 'module';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const [out, w, h, scheme, url, y, click] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: +w, height: +h }, colorScheme: scheme, reducedMotion: 'reduce', deviceScaleFactor: 1 })).newPage();
page.on('pageerror', e => console.log('ERR', e.message));
await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(350);
if (click) { await page.click(click); await page.waitForTimeout(200); }
if (y && +y) { await page.evaluate(v => window.scrollTo(0, +v), y); await page.waitForTimeout(100); }
await page.screenshot({ path: out });
await browser.close();
