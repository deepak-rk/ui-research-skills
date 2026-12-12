// Lists the elements that stick out of a 320 px page when text is set to 200%.   node reflow-debug.mjs home fleet ...
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const U = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'full-app.html')).href;
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 320, height: 800 }, colorScheme: 'dark' })).newPage();
for (const v of process.argv.slice(2)) {
  await page.goto(U + '#/' + v); await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; }); await page.waitForTimeout(120);
  console.log(v, await page.evaluate(() => { const W = document.documentElement.clientWidth, out = ['scrollWidth ' + document.documentElement.scrollWidth], seen = new Set();
    document.querySelectorAll('body *').forEach(n => { const r = n.getBoundingClientRect(); if (r.right <= W + 1 || r.width === 0) return; let clipped = false;
      for (let p = n.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.overflowX !== 'visible' && (getComputedStyle(n).position !== 'absolute' || cs.position !== 'static')) { clipped = true; break; } }
      if (clipped) return; const key = n.tagName + '.' + String(n.className.baseVal ?? n.className).split(' ').slice(0, 3).join('.'); if (seen.has(key)) return; seen.add(key);
      out.push(key + ' w=' + Math.round(r.width) + ' right=' + Math.round(r.right) + ' "' + n.textContent.trim().slice(0, 26) + '"'); });
    return out.slice(0, 14).join('\n  '); }));
  await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
}
await browser.close();
