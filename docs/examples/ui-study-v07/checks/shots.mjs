// node shots.mjs <outDir> <width> <scheme> <url#frag>...   (each arg after scheme: name=url)
import { createRequire } from 'module';
const require = createRequire('C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const [outDir, width, scheme, ...targets] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +width, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' });
const errors = [];
for (const t of targets) {
  const i = t.indexOf('=');
  const name = t.slice(0, i), url = t.slice(i + 1);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(name + ': ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(name + ' console: ' + m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(350);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({ path: `${outDir}/${name}-${width}-${scheme}.png`, fullPage: true });
  console.log(name, 'overflowX=' + over, 'height=' + h);
  await page.close();
}
if (errors.length) console.log('ERRORS\n' + errors.join('\n'));
await browser.close();
