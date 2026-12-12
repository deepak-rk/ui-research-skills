// What a screen reader is given, checked by script.   node a11y.mjs [full-app.html|greenhouse.html|hive.html|sonar.html|weather.html]
// This is not a screen-reader run: nobody listened to it. It reads the browser's own accessibility tree (the roles and names a screen
// reader receives) on every screen and state, and fails if:
//   1. a control, link, picture or group has no name;
//   2. the page has no single h1, or a heading skips a level;
//   3. there is not exactly one main region, or a navigation region has no name;
//   4. an id is used twice, or aria-labelledby / aria-controls / a label's "for" points at nothing;
//   5. something that can take focus is hidden from the tree, or has a positive tabindex;
//   6. a table has no column headers, or a data picture is neither named nor hidden;
//   7. the page title does not change with the screen.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const PAGE = process.argv[2] || 'full-app.html';
const U = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', PAGE)).href;
const VIEWS = ['home', 'home!stale', 'home!first', 'home!loading', 'home!error', 'devices', 'device/a07', 'device/i08', 'fleet', 'fleet!stale', 'builds', 'build/412-Android', 'runner', 'execution/checkout', 'live', 'history', 'run/r2038', 'run/r2038/scenarios', 'run/r2038/log/238', 'run/r2038/cinema', 'run/r2041', 'schedules', 'schedule/nightly', 'assistant/nightly', 'assistant/rc', 'analytics', 'board', 'activity', 'states', 'ideas'];
if (PAGE.startsWith('full')) VIEWS.splice(1, 0, 'home~day', 'home!stale~day');
/* the component ideas new in v07, switched on one at a time where they appear (ideas-v07.js) */
VIEWS.push('home+hall', 'devices+freebar', 'device/a07+frameage', 'device/a07!frozen+frameage', 'run/r2041+pace', 'live+pace', 'run/r2038+reasons', 'assistant/checkout+replay', 'schedule/checkout+replay', 'fleet+silence', 'fleet!stale+silence', 'build/412-Android+shelves', 'build/412-Android!stale+shelves', 'analytics+noise', 'activity+episodes', 'device/a12+crumbs', 'run/r2038+crumbs', 'fleet!late+ageing', 'fleet!lost+ageing', 'home!stale+ageing', 'home+morning');
if (PAGE.startsWith('hive')) VIEWS.splice(1, 0, 'home!large');
const NEED_NAME = /^\s*- (button|link|textbox|searchbox|combobox|checkbox|radio|slider|spinbutton|switch|tab|menuitem|img|navigation|region|dialog)\b(?! ")/;
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1380, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' })).newPage();
const errors = []; page.on('pageerror', e => errors.push(e.message));
let bad = 0, nodes = 0; const titles = new Set();
for (const v of VIEWS) {
  const [vv, sw] = v.split('+'), [rs, f] = vv.split('~'), [r, st] = rs.split('!');
  await page.goto(U + '#/' + r); await page.waitForTimeout(60);
  await page.evaluate(([r, st, f, sw]) => { const name = r.split('/')[0]; let again = false; Object.keys(S.ci).forEach(k => { if (S.ci[k] !== (k === sw)) { S.ci[k] = k === sw; again = true; } }); if ((S.demo[name] || 'default') !== (st || 'default')) { S.demo[name] = st || 'default'; again = true; } if (S.dl && (S.dl.face || 'now') !== (f || 'now')) { S.dl.face = f || 'now'; S.dl.day = 0; again = true; } if (again) redraw(); }, [r, st, f, sw]);
  await page.waitForTimeout(90);
  const tree = await page.locator('body').ariaSnapshot();
  const lines = tree.split('\n'); nodes += lines.length;
  const unnamed = lines.filter(l => NEED_NAME.test(l)).map(l => l.trim());
  const dom = await page.evaluate(() => {
    const out = [], vis = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const hs = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter(vis).map(h => +h.tagName[1]);
    if (hs.filter(x => x === 1).length !== 1) out.push(`${hs.filter(x => x === 1).length} h1 elements`);
    for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) out.push(`heading level jumps from h${hs[i - 1]} to h${hs[i]}`);
    if (document.querySelectorAll('main, [role="main"]').length !== 1) out.push(document.querySelectorAll('main, [role="main"]').length + ' main regions');
    const ids = {}; document.querySelectorAll('[id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; });
    Object.keys(ids).filter(k => ids[k] > 1).forEach(k => out.push(`id "${k}" is used ${ids[k]} times`));
    for (const attr of ['aria-labelledby', 'aria-describedby', 'aria-controls', 'for']) document.querySelectorAll(`[${attr}]`).forEach(e => (e.matches('dialog:not([open])') ? '' : e.getAttribute(attr) || '').split(/\s+/).filter(Boolean).forEach(id => { if (!document.getElementById(id)) out.push(`${attr}="${id}" points at nothing (${e.tagName.toLowerCase()})`); }));
    document.querySelectorAll('[aria-hidden="true"]').forEach(h => h.querySelectorAll('a[href], button, input, select, textarea, [tabindex]').forEach(e => { if (vis(e) && e.tabIndex >= 0 && !e.disabled) out.push(`can take focus but is hidden from the tree: ${e.tagName.toLowerCase()} ${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30)}`); }));
    document.querySelectorAll('#view [role="group"], #view [role="img"]').forEach(e => { if (vis(e) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.querySelector(':scope > title')) out.push(`a ${e.getAttribute('role')} written by hand without a name: ${e.tagName.toLowerCase()}.${(e.getAttribute('class') || '').split(' ')[0]}`); });
    document.querySelectorAll('[tabindex]').forEach(e => { if (+e.getAttribute('tabindex') > 0) out.push('a positive tabindex on ' + e.tagName.toLowerCase()); });
    document.querySelectorAll('table').forEach(t => { if (vis(t) && !t.querySelector('th')) out.push('a table without header cells'); });
    document.querySelectorAll('#view svg').forEach(s => { if (!vis(s)) return; const hidden = s.closest('[aria-hidden="true"]'), named = s.getAttribute('aria-label') || s.querySelector(':scope > title'), role = s.getAttribute('role'); if (!hidden && !(role && named)) out.push(`a drawing that is neither named nor hidden: svg.${(s.getAttribute('class') || '').split(' ')[0]} in ${(s.parentElement.className || s.parentElement.tagName).toString().slice(0, 30)}`); });
    document.querySelectorAll('#view input, #view select, #view textarea').forEach(e => { if (!vis(e) || e.type === 'hidden') return; const lab = e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || (e.id && document.querySelector(`label[for="${e.id}"]`)) || e.closest('label'); if (!lab) out.push(`a form control without a label: ${e.tagName.toLowerCase()}[${e.type || ''}] ${e.name || e.id || ''}`); });
    if (!document.documentElement.lang) out.push('the page has no language');
    return { out: [...new Set(out)], title: document.title };
  });
  titles.add(dom.title);
  const all = [...new Set(unnamed.map(u => 'no name: ' + u)), ...dom.out];
  if (all.length) { bad += all.length; console.log(`${v}: ${all.length} problem(s)\n   ` + all.slice(0, 8).join('\n   ')); }
}
/* a dialog, once open: it has a name, and focus is inside it */
await page.goto(U + '#/builds'); await page.waitForTimeout(80); await page.click('[data-a="fetchBuild"]'); await page.waitForTimeout(150);
{ const dlg = await page.locator('dialog[open]').ariaSnapshot(), inside = await page.evaluate(() => !!document.activeElement.closest('dialog[open]'));
  if (!/^- dialog "/.test(dlg.trim())) { bad++; console.log('an open dialog has no name: ' + dlg.split('\n')[0]); }
  if (!inside) { bad++; console.log('focus is not inside the open dialog'); }
  await page.keyboard.press('Escape'); await page.waitForTimeout(80); if (await page.locator('dialog[open]').count()) { bad++; console.log('Escape does not close the dialog'); } }
if (titles.size < 12) { bad++; console.log(`the page title barely changes with the screen: ${titles.size} titles over ${VIEWS.length} screens (${[...titles].slice(0, 4).join(' | ')})`); }
if (errors.length) { bad += errors.length; console.log('PAGE ERRORS ' + [...new Set(errors)].join('; ')); }
console.log(`${PAGE}: ${VIEWS.length} screens and states, ${nodes} lines of accessibility tree read; ${bad ? bad + ' problems' : 'every control, link, picture and region has a name; headings, regions, ids and labels are in order'}`);
await browser.close();
process.exit(bad ? 1 : 0);
