// Interaction checks for the ideas new in v07.   node flows-v07.mjs plate|abacus|signal|control
// Every new idea runs on the sample lab in the product's real shape (assets/lab-real.js). What every idea must do is checked here, with the
// same words and numbers in each; what one idea draws in its own way is checked by its module, checks/idea-<name>.mjs.
// Opens the page straight from disk; no server is needed.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const IDEA = process.argv[2] || 'plate';
const M = await import('./idea-' + IDEA + '.mjs');
const U = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', IDEA + '.html')).href;
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1380, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
let fails = 0, passes = 0;
const ok = (name, cond, seen) => { cond ? passes++ : fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (seen !== undefined ? '  [' + String(seen).replace(/\s+/g, ' ').slice(0, 140) + ']' : '')); };
const open = async h => { await page.goto(U + '#/' + h); await page.waitForTimeout(150); };
const n = sel => page.locator(sel).count();
const state = async s => { await page.selectOption('#demoState', s); await page.waitForTimeout(100); };
const vstate = () => page.getAttribute('#asVerdict .verdict', 'data-state');
const setTime = async t => { await page.fill('[data-k="asT0"]', t); await page.dispatchEvent('[data-k="asT0"]', 'change'); await page.waitForTimeout(80); };
const MARK = M.IDEA.mark || '#rtSpec button[data-a="rtOpen"]';
const T = { page, ok, n, open, state, U, MARK };
/* every device must be reachable from the home page by a link whose name says the device's full name: in the picture or in a list under it */
const reach = () => page.evaluate(() => DEVICES.filter(d => ![...document.querySelectorAll(`#view a[href="#/device/${d.id}"]`)].some(a => ((a.getAttribute('aria-label') || '') + ' ' + a.textContent).includes(d.name))).map(d => d.name));

// ---------- home: the idea's own picture, from the same data and with the same words as every idea ----------
await open('home');
ok('the Idea list puts the new ideas first, then every idea from v06, and this idea is chosen', await page.evaluate(() => { const g = [...document.querySelectorAll('#conceptSel optgroup')]; return g.length === 2 && g[0].label === 'New in v07' && g[1].label === 'From v06' && [...g[1].querySelectorAll('option')].map(o => o.textContent).join(',') === 'Observatory,Greenhouse,Hive,Sonar,Weather station' && document.querySelector('#conceptSel').value === document.documentElement.dataset.concept && !!g[0].querySelector(`option[value="${document.documentElement.dataset.concept}"]`); }), await page.evaluate(() => [...document.querySelectorAll('#conceptSel option')].map(o => o.textContent).join(',')));
ok('the navigation carries the idea\'s name, and nothing else is renamed', (await page.innerText('.side [data-nav="home"]')).trim() === M.IDEA.name && (await page.locator('.side nav a').allInnerTexts()).map(t => t.replace(/\d+/g, '').trim()).slice(1).join(',') === 'Live runs,History,Devices,Fleet,Builds,Runner,Schedules,Analytics,Status board,Activity');
ok('every device can be reached from the home page by a link that says its full name', (await reach()).length === 0, (await reach()).join(', '));
ok('the big number counts the free devices: 7 of 12', (await page.innerText('.lit .big')).trim().startsWith('7') && (await page.innerText('.lit .big')).includes('of 12 devices free'), await page.innerText('.lit .big'));
ok('the week ahead is drawn in the idea\'s own sign, and the two days with a clash say when', await n('.wweek svg.wg, .weekahead svg.wg') === 7 && await n('.wweek li.clash, .weekahead button.clash') === 2 && (await page.locator('.wweek li.clash, .weekahead button.clash').allInnerTexts()).every(t => /Clash\s*14:00/.test(t)), (await page.locator('.wweek li, .weekahead button').allInnerTexts()).join(' | '));
ok('status words are the product\'s own (Clear, Tail risk, Clash), each beside the idea\'s sign', await page.evaluate(() => { const s = [...document.querySelectorAll('section[aria-labelledby="almH"] .st')]; return s.length === 5 && s.every(e => ['Clear', 'Tail risk', 'Clash'].includes(e.textContent.trim()) && e.querySelector('svg.wg')); }));
ok('the lists under the picture say it in words: 4 runs, 5 next fires', await n('#homeRuns li') === 4 && await n('section[aria-labelledby="almH"] li') === 5);
ok('the seven week tiles are the same height', await page.evaluate(() => new Set([...document.querySelectorAll('.wweek li > *, .weekahead button')].map(e => Math.round(e.getBoundingClientRect().height))).size === 1));
if (M.home) await M.home(T);

// ---------- one host not reporting: the same honest numbers in every idea, drawn the idea's own way ----------
await state('stale');
ok('one host not reporting: the page says so, and the big number counts only devices that are reporting (5, not 7)', (await page.innerText('.callout.warn')).includes('host-east has not reported for 14 min') && (await page.innerText('.callout.warn')).includes('last known') && (await page.innerText('.lit .big')).trim().startsWith('5') && (await page.innerText('.lit')).includes('3 not reporting'), (await page.innerText('.lit .big')).replace(/\s+/g, ' '));
ok('one host not reporting: it is first under "Needs attention", and its run says last known', (await page.innerText('section[aria-labelledby="attH"] li >> nth=0')).includes('host-east has not reported') && (await page.innerText('#homeRuns')).includes('installing app, last known'), await page.innerText('#homeRuns li >> nth=2'));
ok('one host not reporting: its three devices are drawn as last known, say so to a screen reader, and the key explains the drawing', await n(M.IDEA.gone) === 3 && /last known: available/.test(await page.evaluate(() => [...document.querySelectorAll('#view a[href="#/device/a16"]')].map(a => (a.getAttribute('aria-label') || '') + a.textContent).join(' '))) && /last known|not reporting/i.test(await page.innerText('.dialp .legend')), await n(M.IDEA.gone));
ok('one host not reporting: every device is still reachable, named in full', (await reach()).length === 0, (await reach()).join(', '));
if (M.stale) await M.stale(T);

// ---------- first run, loading, hub not answering ----------
await state('first');
ok('first run: the idea draws its own empty picture beside the next step, with nothing in it to click', await n('#heroBox a') === 0 && await n('.hero .empty') === 1 && await n(M.IDEA.first[0]) === M.IDEA.first[1] && await n('.hero .empty pre.code') === 1, await n(M.IDEA.first[0]));
await state('loading'); ok('loading: a skeleton in the shape of the page', await n('#view .skel') > 3);
await state('error'); ok('hub not answering: a notice over the last picture', await n('#view .callout.bad') === 1 && await n('#heroBox svg, #heroBox a') > 0);
await state('default');

// ---------- the same home at phone width ----------
await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(260);
for (const o of ['default', 'stale', 'first']) { await state(o); await page.waitForTimeout(120); ok(`on a phone the page does not scroll sideways, and the picture fits its box (state "${o}")`, await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && [...document.querySelectorAll('#heroBox svg')].every(s => s.getBoundingClientRect().right <= document.querySelector('#heroBox').getBoundingClientRect().right + 1))); }
await state('default');
if (M.phone) await M.phone(T);
await page.setViewportSize({ width: 1380, height: 900 }); await page.waitForTimeout(260);

// ---------- the clash engine and the verdict: the same rules in every idea, the idea's own sign ----------
await open('assistant/checkout');
ok('Checkout regression at 14:00 clashes on 2 of 7 days, with the idea\'s sign on the banner', await vstate() === 'clash' && (await page.textContent('#asVerdict .count')).replace(/\s/g, '') === '2/7' && await n('#asVerdict .eclbig.wg') === 1, await vstate());
await setTime('16:00'); const s1 = await vstate(); await setTime('14:05'); const s2 = await vstate(); await setTime('14:00'); const s3 = await vstate();
ok('16:00 is clear, 14:05 a tail risk, 14:00 a clash: the same as in every idea', [s1, s2, s3].join(',') === 'clear,tail,clash', [s1, s2, s3].join(','));
ok('save is disabled in a clash, with the reason beside it', await page.isDisabled('[data-a="asApply"]') && (await page.innerText('#asFoot')).includes('Resolve'));
await open('schedules');
ok('the schedule list uses the idea\'s sign beside every Clear, Tail risk and Clash', await page.evaluate(() => { const s = [...document.querySelectorAll('#scRows .st')].filter(e => /^(Clear|Tail risk|Clash)/.test(e.textContent.trim())); return s.length >= 9 && s.every(e => e.querySelector('svg.wg')); }));

// ---------- a run in the idea's own shape ----------
await open('run/r2038');
ok('the run shape has one mark per scenario: 40', await n(MARK) === 40, await n(MARK));
ok('the shape is named for the idea, and the bars are one click away', (await page.innerText('[data-a="rtShape"][data-v="stars"]')).trim() === M.IDEA.shape && await n('[data-a="rtShape"][data-v="bars"]') === 1, await page.innerText('[data-a="rtShape"][data-v="stars"]'));
await page.click(MARK + '[data-v="s23"]'); await page.waitForTimeout(150);
ok('a mark opens its scenario', await n('#scn-s23[data-open="1"]') === 1);
await open('run/r2038'); await page.click('[data-a="rtShape"][data-v="bars"]'); await page.waitForTimeout(100);
ok('bars: a failed bar carries a dot beyond its end, so it is not told from a passed one by colour alone', await page.evaluate(() => { const dot = sel => [...document.querySelectorAll(sel)].map(e => getComputedStyle(e, '::before').content); return dot('#rtSpec .spectrum button.failed').length === 2 && dot('#rtSpec .spectrum button.failed').every(c => c !== 'none' && c !== 'normal'); }));
await page.click('[data-a="rtShape"][data-v="stars"]'); await page.waitForTimeout(100);
if (M.run) await M.run(T);
await open('run/r2041');
ok('a live run draws its shape as it goes: one mark running, the rest not started', await n(MARK + '.running') === 1 && await n(MARK + '.pending') > 20, await n(MARK + '.running'));
await open('run/r2032');
ok('a run that stopped before any test has no shape to draw: the page says where it stopped and whose problem it is', await n(MARK) === 0 && (await page.innerText('#view')).includes('Stopped at') && (await page.innerText('h1')).includes('Setup problem'));

// ---------- the rest of the app is the shared one ----------
for (const v of ['devices', 'device/a07', 'device/a21', 'fleet', 'builds', 'runner', 'live', 'history', 'schedule/checkout', 'schedule/launch', 'analytics', 'board', 'activity', 'states', 'ideas']) { await open(v); ok(`${v} renders`, await n('#view > *') > 0 && (await page.innerText('#view h1')).length > 0); }
await open('live');
ok('a live run says "Preparing" until its tests start, then "Running" (the product\'s own words)', await page.evaluate(() => { const w = [...document.querySelectorAll('#view .st')].map(e => e.textContent.trim()); return w.includes('Preparing') && w.includes('Running'); }));
await open('ideas'); await page.click('[data-k="ciripples"]'); await open('assistant/rc');
ok('a component idea can be switched on in this idea too (ripples on the banner)', await n('#asVerdict .ripples') === 1);
await page.click('[data-k="ciripples"]').catch(() => {}); await open('ideas'); if (await page.isChecked('[data-k="ciripples"]')) await page.click('[data-k="ciripples"]');

// ---------- switching idea keeps the screen and the theme ----------
await open('run/r2038'); if ((await page.getAttribute('html', 'data-theme')) !== 'light') await page.click('#themeBtn');
await page.selectOption('#conceptSel', 'observatory'); await page.waitForTimeout(400);
ok('switching to Observatory keeps the screen and the theme', page.url().includes('full-app.html') && page.url().endsWith('#/run/r2038') && (await page.getAttribute('html', 'data-theme')) === 'light', page.url().split('/').pop());
console.log(errors.length ? 'PAGE ERRORS\n' + [...new Set(errors)].join('\n') : 'no page errors');
console.log(`${IDEA}: ${passes} passed, ${fails} failed`);
await browser.close();
process.exit(fails || errors.length ? 1 : 0);
