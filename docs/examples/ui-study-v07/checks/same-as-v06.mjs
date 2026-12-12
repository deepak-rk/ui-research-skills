// Nothing from v06 may change.   node same-as-v06.mjs [full-app.html|greenhouse.html|hive.html|sonar.html|weather.html]
// v07 keeps the five ideas of v06 beside its new ones. This script opens the same idea in ../../v06 and in v07 and, for every screen and
// state, compares:
//   1. the HTML the screen is made of (the whole #view), character for character;
//   2. a picture of the app (everything under the study bar) at a desktop and a phone width, pixel for pixel.
// The study bar itself is left out: its title and its Idea list are meant to differ. The Component ideas page is compared panel by panel:
// each of v06's three panels must be in v07 unchanged; v07 adds its own after them.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const PAGE = process.argv[2] || 'full-app.html';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NEW = pathToFileURL(path.join(HERE, PAGE)).href, OLD = pathToFileURL(path.join(HERE, '..', 'v06', PAGE)).href;
/* a view is route!state~face (as in audit.mjs), then optionally +switch for a v06 component idea that is switched on */
const VIEWS = ['home', 'home!stale', 'home!first', 'home!loading', 'home!error', 'devices', 'devices!loading', 'device/a07', 'device/i08', 'device/a21', 'fleet', 'fleet!stale', 'builds', 'builds!empty', 'build/412-Android', 'build/409-Android', 'runner', 'runner!badconfig', 'execution/checkout', 'live', 'live!empty', 'history', 'run/r2038', 'run/r2038/scenarios', 'run/r2038/log/238', 'run/r2038/cinema', 'run/r2041', 'run/r2044', 'run/r2040', 'schedules', 'schedules!empty', 'schedule/nightly', 'schedule/checkout', 'schedule/locale', 'assistant/nightly', 'assistant/rc', 'assistant/new', 'assistant/rc!checking', 'analytics', 'board', 'activity', 'states',
  'live+arc', 'run/r2041+arc', 'schedule/checkout+loom', 'assistant/rc+ripples'];
if (PAGE.startsWith('full')) VIEWS.splice(1, 0, 'home~day', 'home!stale~day');
if (PAGE.startsWith('hive')) VIEWS.splice(1, 0, 'home!large');
const browser = await chromium.launch();
let bad = 0, same = 0, shots = 0;
/* each screen is opened in a page of its own, so nothing a screen left behind (a scroll position, an open row) can make two pictures differ */
const show = async (ctx, base, v) => {
  const [rest, sw] = v.split('+'), [rs, f] = rest.split('~'), [r, st] = rs.split('!');
  const page = await ctx.newPage(); page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  await page.goto(base + '#/home'); await page.waitForTimeout(30);
  await page.evaluate(([r, st, f, sw]) => { S.paused = true; S.demo = {}; S.demo[r.split('/')[0]] = st || 'default'; ['arc', 'loom', 'ripples'].forEach(k => { S.ci[k] = sw === k; }); if (S.dl) { S.dl.face = f || 'now'; S.dl.day = 0; S.dl.rings = 'devices'; } }, [r, st, f, sw]);
  await page.goto(base + '#/' + r);
  await page.evaluate(() => { freshness(); redraw(); return document.fonts.ready.then(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))); });
  await page.waitForTimeout(60);
  return page;
};
const html = page => page.evaluate(() => document.querySelector('#view').innerHTML);
const firstDiff = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return `at character ${i}: v06 "${a.slice(Math.max(0, i - 40), i + 60).replace(/\s+/g, ' ')}" | v07 "${b.slice(Math.max(0, i - 40), i + 60).replace(/\s+/g, ' ')}"`; };
/* two pictures, pixel for pixel: how many differ, by how much, and where */
const pixels = (page, a, b) => page.evaluate(async ([A, B]) => {
  const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const [ia, ib] = await Promise.all([load(A), load(B)]);
  const get = i => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height); };
  const da = get(ia), db = get(ib); if (da.width !== db.width || da.height !== db.height) return `the pictures are ${da.width}x${da.height} and ${db.width}x${db.height}`;
  let n = 0, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, mx = 0;
  for (let i = 0; i < da.data.length; i += 4) { const d = Math.max(Math.abs(da.data[i] - db.data[i]), Math.abs(da.data[i + 1] - db.data[i + 1]), Math.abs(da.data[i + 2] - db.data[i + 2])); if (d) { n++; mx = Math.max(mx, d); const p = i / 4, x = p % da.width, y = Math.floor(p / da.width); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  return { n, say: `${n} pixels differ (by up to ${mx} of 255), inside ${x0},${y0} to ${x1},${y1} of a ${da.width}x${da.height} picture` };
}, [a.toString('base64'), b.toString('base64')]);
/* The browser does not draw the same page twice to the last pixel: the soft edge of a rounded corner can come out a shade apart.
   Drawing one unchanged page twice gave up to 16 such pixels. A changed style moves hundreds. So up to NOISE pixels count as the same. */
const NOISE = 40; let noisiest = 0;
for (const w of [1380, 375]) {
  /* nothing is fetched from the network, so both pages are drawn in the same fallback font and a picture cannot differ by when a web font arrived */
  const mk = async () => { const c = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' }); await c.route(u => !u.href.startsWith('file:'), r => r.abort()); return c; };
  const co = await mk(), cn = await mk(), errs = [];
  for (const v of VIEWS) {
    const po = await show(co, OLD, v), pn = await show(cn, NEW, v);
    const a = await html(po), b = await html(pn);
    if (a !== b) { bad++; console.log(`DIFFERENT HTML  ${v} at ${w}px  ${firstDiff(a, b)}`); }
    else {
      const sa = await po.locator('.shell').screenshot({ animations: 'disabled' }), sb = await pn.locator('.shell').screenshot({ animations: 'disabled' }); shots++;
      const d = Buffer.compare(sa, sb) ? await pixels(pn, sa, sb) : { n: 0 };
      if (typeof d === 'string' || d.n > NOISE) { bad++; console.log(`DIFFERENT PICTURE  ${v} at ${w}px: ${d.say || d} (the HTML is the same, so a style changed)`); } else { same++; noisiest = Math.max(noisiest, d.n); }
    }
    errs.push(...po.errs, ...pn.errs); await po.close(); await pn.close();
  }
  /* the Component ideas page: every panel of v06 is in v07, unchanged and in the same order; v07's own panels come after them */
  const po = await show(co, OLD, 'ideas'), pn = await show(cn, NEW, 'ideas');
  const panels = p => p.evaluate(() => [...document.querySelectorAll('#view > section.panel')].map(s => s.outerHTML));
  const pa = await panels(po), pb = await panels(pn);
  pa.forEach((h, i) => { if (pb[i] !== h) { bad++; console.log(`DIFFERENT HTML  ideas, panel ${i + 1} at ${w}px  ${firstDiff(h, pb[i] || '')}`); } else same++; });
  errs.push(...po.errs, ...pn.errs);
  if (errs.length) { bad += errs.length; console.log('PAGE ERRORS ' + [...new Set(errs)].join('; ')); }
  await co.close(); await cn.close();
}
console.log(`${PAGE}: ${same} screens and states compared with v06 at 2 widths, ${shots} pairs of pictures (drawing noise: ${noisiest} pixels at most, ${NOISE} allowed); ${bad ? bad + ' differences' : 'same as v06'}`);
await browser.close();
process.exit(bad ? 1 : 0);
