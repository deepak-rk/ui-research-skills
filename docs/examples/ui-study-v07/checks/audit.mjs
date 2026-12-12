// v06 audit: contrast of the token pairs in use (dark and light, both accents); page overflow at 7 widths;
// page overflow with text at 200% on a 320 px screen; control sizes at phone width.
//   node audit.mjs            (opens ../full-app.html straight from disk; no server needed)
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const PAGE = process.argv[2] || 'full-app.html';
const U = process.env.BASE || pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', PAGE)).href;
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1380, height: 900 } })).newPage();
await page.goto(U + '#/states'); await page.waitForTimeout(200);
const PAIRS = [ // [label, foreground, background, minimum ratio, scope]
  ['body text on page', 'var(--ink)', 'var(--surface)', 4.5],
  ['body text on panel', 'var(--ink)', 'var(--raised)', 4.5],
  ['muted text on page', 'var(--muted)', 'var(--surface)', 4.5],
  ['muted text on panel', 'var(--muted)', 'var(--raised)', 4.5],
  ['muted text on raised-2', 'var(--muted)', 'var(--raised-2)', 4.5],
  ['muted text on sunken (log)', 'var(--muted)', 'var(--sunken)', 4.5],
  ['primary button label', 'var(--on-accent)', 'var(--accent)', 4.5],
  ['primary button label, hover', 'var(--on-accent)', 'var(--accent-hover)', 4.5],
  ['accent as text or line on panel (hand, now label, eclipse disc)', 'var(--accent)', 'var(--raised)', 4.5],
  ['accent on sunken', 'var(--accent)', 'var(--sunken)', 4.5],
  ['focus ring on page', 'var(--focus)', 'var(--surface)', 3],
  ['control border on page', 'color-mix(in oklab, var(--ink) 55%, var(--surface))', 'var(--surface)', 3],
  ['danger mark on panel (eclipse overlap, failed arc, failed star)', 'var(--danger)', 'var(--raised)', 3],
  ['warning mark on panel', 'var(--warning)', 'var(--raised)', 3],
  ['success mark on panel', 'var(--success)', 'var(--raised)', 3],
  ['a past run on the dial (arc on panel)', 'color-mix(in oklab, var(--ink) 56%, var(--raised))', 'var(--raised)', 3],
  ['a scheduled run on the dial (line on panel)', 'color-mix(in oklab, var(--ink) 78%, var(--raised))', 'var(--raised)', 3],
  ['a passed mark in a run shape (bar, cell) on panel', 'var(--mark-passed)', 'var(--raised)', 3],
  ['danger as small text on panel (offline, too warm)', 'var(--danger)', 'var(--raised)', 4.5],
  ['warning as small text on panel', 'var(--warning)', 'var(--raised)', 4.5],
  ['a dim mark: accent at 70% on panel (a blip waiting for the next sweep)', 'color-mix(in srgb, var(--accent) 70%, var(--raised))', 'var(--raised)', 3],
  ['a constellation line on panel', 'color-mix(in oklab, var(--ink) 55%, var(--raised))', 'var(--raised)', 3],
  ['danger count on clash banner (strong end)', 'var(--danger)', 'color-mix(in oklab, var(--danger) 26%, var(--surface))', 3],
  ['text on clash banner (strong end)', 'var(--ink)', 'color-mix(in oklab, var(--danger) 26%, var(--surface))', 4.5],
  ['text on clear banner (strong end)', 'var(--ink)', 'var(--accent-tint-2)', 4.5],
  ['eclipse disc on clear banner', 'var(--accent)', 'var(--accent-tint-2)', 3],
  ['text on tail banner', 'var(--ink)', 'var(--warning-tint)', 4.5],
  ['warning count on tail banner', 'var(--warning)', 'var(--warning-tint)', 3],
  ['text on danger callout', 'var(--ink)', 'var(--danger-tint)', 4.5],
  ['log WARN level on sunken', 'var(--warning)', 'var(--sunken)', 4.5],
  ['log ERROR level on sunken', 'var(--danger)', 'var(--sunken)', 4.5],
  ['lit panel: text', 'var(--ink)', 'var(--surface)', 4.5, 'alt'],
  ['lit panel: muted text', 'var(--muted)', 'var(--surface)', 4.5, 'alt'],
];
let bad = 0, checked = 0;
for (const theme of ['dark', 'light']) for (const accent of (PAGE.startsWith('full') ? ['polar', 'aurora'] : ['polar'])) {
  const rows = await page.evaluate(({ theme, accent, PAIRS }) => {
    document.documentElement.dataset.theme = theme; document.documentElement.dataset.accent = accent;
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
    const host = document.createElement('div'); document.body.appendChild(host);
    const alt = document.createElement('div'); alt.dataset.surface = 'alt'; document.body.appendChild(alt);
    const rgb = (expr, scope) => { const e = document.createElement('i'); e.style.color = expr; (scope === 'alt' ? alt : host).appendChild(e); const c = getComputedStyle(e).color; cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; e.remove(); return [d[0], d[1], d[2]]; };
    const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const L = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    const out = PAIRS.map(p => { const a = L(rgb(p[1], p[4])), b = L(rgb(p[2], p[4])); const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); return [p[0], +r.toFixed(2), p[3]]; });
    host.remove(); alt.remove(); return out;
  }, { theme, accent, PAIRS });
  const fails = rows.filter(r => r[1] < r[2]); bad += fails.length; checked += rows.length;
  console.log(`${theme}/${accent}: ${rows.length - fails.length}/${rows.length} pass; closest to the limit: ${rows.slice().sort((a, b) => a[1] / a[2] - b[1] / b[2]).slice(0, 3).map(r => `${r[0]} ${r[1]} (needs ${r[2]})`).join('; ')}`);
  fails.forEach(f => console.log('   FAIL ' + f.join(' | ')));
}
await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.documentElement.dataset.accent = 'polar'; });
const views = ['home', 'home!stale', 'home!first', 'devices', 'device/a07', 'device/i08', 'fleet', 'builds', 'build/412-Android', 'runner', 'execution/checkout', 'live', 'history', 'run/r2038', 'run/r2038/scenarios', 'run/r2038/log/238', 'run/r2038/cinema', 'run/r2041', 'schedules', 'schedule/nightly', 'assistant/nightly', 'assistant/rc', 'analytics', 'board', 'activity', 'states', 'ideas'];
if (PAGE.startsWith('full')) views.splice(1, 0, 'home~day', 'home!stale~day');   /* Observatory's home has a second face: the day as a dial */
if (PAGE.startsWith('hive')) views.splice(1, 0, 'home!large');                    /* Hive's home has a preview with 100 devices */
/* a view is route!state~face: the state is one of "Show state", the face is Observatory's second picture */
const go = async v => { const [rs, f] = v.split('~'), [r, st] = rs.split('!'); await page.goto(U + '#/' + r); await page.evaluate(([r, st, f]) => { if (typeof S === 'undefined') return; const name = r.split('/')[0]; let again = false; if ((S.demo[name] || 'default') !== (st || 'default')) { S.demo[name] = st || 'default'; again = true; } if (S.dl && (S.dl.face || 'now') !== (f || 'now')) { S.dl.face = f || 'now'; S.dl.day = 0; again = true; } if (again) redraw(); }, [r, st, f]); };
const overflow = async () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
for (const w of [320, 375, 768, 1024, 1280, 1440, 1920]) {
  await page.setViewportSize({ width: w, height: 900 }); const over = [];
  for (const v of views) { await go(v); await page.waitForTimeout(60); const o = await overflow(); if (o > 0) over.push(v + '+' + o); }
  console.log(`width ${w}: ${over.length ? 'OVERFLOW ' + over.join(', ') : 'no page overflow on ' + views.length + ' screens'}`); bad += over.length;
}
// text at 200% on a 320 px screen: the page must reflow, not scroll sideways
await page.setViewportSize({ width: 320, height: 800 }); { const over = [];
  for (const v of views) { await go(v); await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; }); await page.waitForTimeout(80); const o = await overflow(); if (o > 0) over.push(v + '+' + o); await page.evaluate(() => { document.documentElement.style.fontSize = ''; }); }
  console.log(`text at 200%, width 320: ${over.length ? 'OVERFLOW ' + over.join(', ') : 'no page overflow on ' + views.length + ' screens'}`); bad += over.length; }
await page.setViewportSize({ width: 375, height: 800 });
const small = [];
for (const v of views) { await go(v); await page.waitForTimeout(60); const s = await page.evaluate(() => [...document.querySelectorAll('#view button, #view a.btn, #view select, #view input, .tabbar a, .tabbar button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 24 || r.height < 24) && e.type !== 'checkbox' && e.type !== 'radio' && e.type !== 'range' && !e.closest('.spectrum') && !e.closest('.tl') && !e.closest('.sky2'); }).map(e => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))); if (s.length) small.push(v + ': ' + [...new Set(s)].slice(0, 4).join(', ')); }
bad += small.length;
console.log(small.length ? 'CONTROLS UNDER 24px\n  ' + small.join('\n  ') : 'no control under 24x24 at 375px (stars, bars and timeline blocks excepted: each has a full-size alternative, and a star\'s hit area is 18 px wider than it looks)');
console.log(`${PAGE}: ${checked} contrast pairs checked; ${bad ? bad + ' problems' : 'audit clean'}`);
await browser.close();
process.exit(bad ? 1 : 0);
