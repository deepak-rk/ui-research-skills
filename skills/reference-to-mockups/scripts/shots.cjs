// Read-only screenshots of a running app or of an HTML file on disk.
//
//   node shots.cjs <out-dir> <base> <name=path> [<name=path> ...]
//
//   base   http://localhost:5173   or   file:///C:/path/to/mockups.html
//   path   /devices   or   #portal   (appended to base)
//
// Environment:
//   PW_FROM   folder of a project that has Playwright installed (default: current folder)
//   W, H      viewport, default 1440 x 900
//   SCHEME    dark | light, default dark
//   WAIT      milliseconds to wait after load, default 2000
//   STORAGE   JSON object written to localStorage before the page loads, e.g. to mark a welcome tour as seen
//   DISMISS   name of a button to click if present (e.g. "Skip")
//
// In Git Bash on Windows, set MSYS_NO_PATHCONV=1 first, or a path such as /devices is rewritten into a
// Windows folder path and every page fails with "invalid URL".
//
// It only loads pages and takes pictures. It never clicks anything except the DISMISS button.
// Look at every picture before sharing it: a running app can show machine names, user names or customer data.
const { createRequire } = require('module');
const path = require('path');
const fs = require('fs');
const req = createRequire(path.resolve(process.env.PW_FROM || '.', 'noop.js'));
let chromium;
try { ({ chromium } = req('playwright')); } catch (e) { ({ chromium } = req('@playwright/test')); }

const [out, base, ...pages] = process.argv.slice(2);
if (!out || !base || !pages.length) { console.error('usage: node shots.cjs <out-dir> <base> <name=path> ...'); process.exit(2); }
const W = +(process.env.W || 1440), H = +(process.env.H || 900), WAIT = +(process.env.WAIT || 2000);

(async () => {
  fs.mkdirSync(out, { recursive: true });
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ channel: 'chrome' }); }
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, colorScheme: process.env.SCHEME || 'dark' });
  if (process.env.STORAGE) {
    await ctx.addInitScript((items) => { try { for (const k in items) localStorage.setItem(k, typeof items[k] === 'string' ? items[k] : JSON.stringify(items[k])); } catch (e) {} }, JSON.parse(process.env.STORAGE));
  }
  const page = await ctx.newPage();
  let failed = 0;
  for (const spec of pages) {
    const i = spec.indexOf('='), name = spec.slice(0, i), p = spec.slice(i + 1);
    try {
      await page.goto(base + p, { waitUntil: 'load', timeout: 20000 });
      await page.waitForTimeout(WAIT);
      if (process.env.DISMISS) {
        const b = page.getByRole('button', { name: process.env.DISMISS });
        if (await b.count()) { await b.first().click(); await page.waitForTimeout(400); }
      }
      await page.screenshot({ path: path.join(out, name + '.png') });
      console.log('ok     ', name);
    } catch (e) { failed++; console.log('FAILED ', name, String(e.message).split('\n')[0]); }
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
