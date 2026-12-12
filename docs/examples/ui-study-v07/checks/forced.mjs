// Forced colours (Windows contrast themes), emulated in a dark and a light palette.   node forced.mjs [full-app.html|greenhouse.html|hive.html|sonar.html|weather.html]
// Forced colours remove backgrounds and shadows. So anything that is told apart by a fill has to keep that fill or be drawn another way.
// This script checks the things that were found missing by eye, so they cannot go missing again:
//   1. the theme follows the system palette, and the theme button is hidden;
//   2. what is pressed or current has an outline;
//   3. in the bars of a run, a failed bar differs from a passed one, and carries its dot; a skipped one is dashed;
//   4. marks drawn with boxes keep a fill: the dots of past fires, a loading skeleton, the idea's own marks.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import fs from 'fs';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const PAGE = process.argv[2] || 'full-app.html';
const U = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', PAGE)).href;
const browser = await chromium.launch();
let fails = 0, passes = 0;
const ok = (name, cond, seen) => { cond ? passes++ : fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (seen !== undefined ? '  [' + String(seen).replace(/\s+/g, ' ').slice(0, 140) + ']' : '')); };
const CLEAR = ['rgba(0, 0, 0, 0)', 'transparent'];
for (const scheme of ['dark', 'light']) {
  const page = await (await browser.newContext({ viewport: { width: 1380, height: 900 }, colorScheme: scheme, forcedColors: 'active', reducedMotion: 'reduce' })).newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const css = (sel, prop, pseudo) => page.evaluate(([sel, prop, pseudo]) => { const e = document.querySelector(sel); return e ? getComputedStyle(e, pseudo || null)[prop] : null; }, [sel, prop, pseudo]);
  const open = async h => { await page.goto(U + '?theme=' + (scheme === 'dark' ? 'light' : 'dark') + '#/' + h); await page.waitForTimeout(160); };
  const T = `[${scheme} palette] `;

  await open('home');
  ok(T + 'the theme follows the system palette, even when the address asks for the other one', await page.getAttribute('html', 'data-theme') === scheme, await page.getAttribute('html', 'data-theme'));
  ok(T + 'the theme button is hidden: it could only make the drawings disagree with the page', await css('#themeBtn', 'display') === 'none');
  ok(T + 'the current page in the navigation has an outline', (await css('.nav a[aria-current="page"]', 'outlineStyle')) === 'solid');
  const canvas = await page.evaluate(() => { const e = document.createElement('i'); e.style.cssText = 'forced-color-adjust:none;background:Canvas'; document.body.appendChild(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; });   /* the system's page colour */
  if (PAGE.startsWith('full')) ok(T + 'Observatory: the pressed face of the home picture has an outline', (await css('[data-a="dlFace"][aria-pressed="true"]', 'outlineStyle')) === 'solid');
  if (PAGE.startsWith('weather')) {
    ok(T + 'Weather: an hour\'s cloud keeps its fill, and an hour that has passed is still hollow', !CLEAR.includes(await css('#heroBox .whours li:not(.past) .wbar i', 'backgroundColor')) && (await css('#heroBox .whours li:not(.past) .wbar i', 'backgroundColor')) !== canvas && (await css('#heroBox .whours li.past .wbar i', 'boxShadow')) !== 'none', await css('#heroBox .whours li:not(.past) .wbar i', 'backgroundColor'));
    ok(T + 'Weather: the hour that is now is still boxed', (await css('#heroBox .whours li.now', 'boxShadow')) !== 'none');
  }
  await page.selectOption('#demoState', 'loading'); await page.waitForTimeout(80);
  ok(T + 'a loading skeleton can still be seen', !CLEAR.includes(await css('#view .skel', 'backgroundColor')) && (await css('#view .skel', 'backgroundColor')) !== canvas, await css('#view .skel', 'backgroundColor'));

  await open('run/r2038');
  await page.click('[data-a="rtShape"][data-v="bars"]'); await page.waitForTimeout(100);
  const pass = await css('#rtSpec .spectrum button.passed', 'backgroundColor'), fail = await css('#rtSpec .spectrum button.failed', 'backgroundColor');
  ok(T + 'bars: a failed bar is filled and a passed one is not, so they differ without colour', pass !== fail && pass === canvas, `passed ${pass}, failed ${fail}`);
  ok(T + 'bars: a failed bar carries its dot', !['none', 'normal'].includes(await css('#rtSpec .spectrum button.failed', 'content', '::before')) && (await css('#rtSpec .spectrum button.failed', 'backgroundColor', '::before')) === fail);
  ok(T + 'bars: a bar that could not run is hatched, and a skipped one is dashed', (await css('#rtSpec .spectrum button.broken', 'backgroundImage')).includes('gradient') && (await css('#rtSpec .spectrum button.skipped', 'borderTopStyle')) === 'dashed');
  await page.click('[data-a="rtShape"][data-v="stars"]'); await page.waitForTimeout(100);
  if (PAGE.startsWith('hive')) ok(T + 'Hive: a capped cell is filled, one that could not run is hollow, and a failed one keeps its crack', (await css('#rtSpec button.hexc.passed polygon', 'fill')) !== (await css('#rtSpec button.hexc.broken polygon', 'fill')) && (await css('#rtSpec button.hexc.failed .crack', 'stroke')) !== (await css('#rtSpec button.hexc.failed polygon', 'fill')));
  if (PAGE.startsWith('greenhouse')) ok(T + 'Greenhouse: a withered seedling\'s cell keeps its tint and its cross', !CLEAR.includes(await css('#rtSpec .cell.failed', 'backgroundColor')) && (await css('#rtSpec .cell.failed', 'backgroundColor')) !== canvas && (await page.getAttribute('#rtSpec .cell.failed svg path >> nth=0', 'd')).includes('l5 5'), await css('#rtSpec .cell.failed', 'backgroundColor'));
  if (PAGE.startsWith('sonar')) ok(T + 'Sonar: the dot of a failed sounding hangs under it', parseFloat(await css('#rtSpec .spectrum.sound button.failed', 'top', '::before')) > 0);
  ok(T + 'the selected tab has an outline', (await css('.tabs button[aria-selected="true"]', 'outlineStyle')) === 'solid');

  await open('schedules');
  ok(T + 'the dots of a schedule\'s last fires keep their fills, and a failed one is a different shape', !CLEAR.includes(await css('#scRows .dots i:not(.f):not(.s):not(.b)', 'backgroundColor')) && (await css('#scRows .dots i.f', 'borderTopLeftRadius')) !== (await css('#scRows .dots i:not(.f):not(.s):not(.b)', 'borderTopLeftRadius')), await css('#scRows .dots i.f', 'backgroundColor'));
  await open('assistant/rc');
  ok(T + 'the assistant\'s timeline keeps its blocks, and the clash on it is still hatched', !CLEAR.includes(await css('.tl .bk.ours', 'backgroundColor')) && (await css('.tl .bk.hit', 'backgroundImage')).includes('gradient'));
  /* an idea new in v07 checks its own marks too (checks/idea-<name>.mjs) */
  const mod = path.join(path.dirname(fileURLToPath(import.meta.url)), 'idea-' + PAGE.replace('.html', '') + '.mjs');
  if (fs.existsSync(mod)) { const M = await import(pathToFileURL(mod).href); if (M.forced) await M.forced({ page, ok, T, css, canvas, CLEAR }); }
  if (errors.length) { fails += errors.length; console.log('PAGE ERRORS ' + [...new Set(errors)].join('; ')); }
  await page.context().close();
}
console.log(`${PAGE} in forced colours: ${passes} passed, ${fails} failed`);
await browser.close();
process.exit(fails ? 1 : 0);
