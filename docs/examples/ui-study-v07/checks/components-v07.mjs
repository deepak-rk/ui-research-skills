// The thirteen component ideas new in v07, switched on and off where they belong.   node components-v07.mjs [page.html ...]
// Default: full-app.html (v06's sample lab) and plate.html (the lab in the product's real shape). For each idea: switch it on from the
// Component ideas page, open the screen where it belongs, check it is there and says what it should; switch it off and check it is gone.
// Then every component's screen at 320 px with text at 100% and 200% (no sideways scroll), and forced colours in a dark and a light
// palette (data drawn with boxes keeps its fills; chips keep a border; the current ladder step has an outline).
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = process.argv.slice(2).length ? process.argv.slice(2) : ['full-app.html', 'plate.html'];
const KEYS = ['hall', 'freebar', 'frameage', 'pace', 'reasons', 'replay', 'silence', 'shelves', 'noise', 'episodes', 'crumbs', 'ageing', 'morning'];
let fails = 0, passes = 0; const errors = [];
const ok = (name, cond, seen) => { cond ? passes++ : fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (seen !== undefined ? '  [' + String(seen).replace(/\s+/g, ' ').slice(0, 150) + ']' : '')); };
const browser = await chromium.launch();
for (const PAGE of PAGES) {
  const U = pathToFileURL(path.join(DIR, PAGE)).href, T = `[${PAGE.replace('.html', '')}] `;
  const ctx = await browser.newContext({ viewport: { width: 1380, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' }), page = await ctx.newPage();
  page.on('pageerror', e => errors.push(PAGE + ': ' + e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(PAGE + ': console: ' + m.text()); });
  const open = async h => { await page.goto(U + '#/' + h); await page.waitForTimeout(140); };
  const n = sel => page.locator(sel).count();
  const txt = async sel => (await n(sel)) ? (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ') : '';
  const state = async s => { await page.selectOption('#demoState', s); await page.waitForTimeout(100); };
  const options = () => page.evaluate(() => [...document.querySelectorAll('#demoState option')].map(o => o.value));
  const sw = async (k, on) => { await open('ideas'); const c = page.locator(`[data-k="ci${k}"]`); if ((await c.isChecked()) !== on) await c.click(); await page.waitForTimeout(60); };
  const REAL = await (async () => { await open('home'); await page.evaluate(() => { S.paused = true; }); return page.evaluate(() => REAL); })();

  // ---------- the Component ideas page ----------
  await open('ideas');
  ok(T + 'the Component ideas page keeps v06\'s three panels first, then thirteen new ones, each marked "New in v07" with its own switch', await page.evaluate(KEYS => { const p = [...document.querySelectorAll('#view > section.panel')]; return p.length === 16 && ['Launch arc', 'Loom', 'Ripples'].every((t, i) => p[i].querySelector('h2').textContent.trim() === t) && p.slice(3).every((s, i) => s.dataset.ci === KEYS[i] && s.querySelector('.tag.new7') && s.querySelector(`input[data-k="ci${KEYS[i]}"]`) && /Where it is weak/.test(s.textContent)); }, KEYS));
  ok(T + 'every new component is off until switched on', await page.evaluate(KEYS => KEYS.every(k => S.ci[k] === false), KEYS));

  // ---------- 1. hall arrow ----------
  await sw('hall', true); await open('home');
  const hl = await txt('.lit .hall');
  ok(T + 'hall arrow: the big number gains an arrow, a word for the next 30 min, and the next change by name', await n('.lit .hall svg.harrow path') >= 1 && /^(Rising|Falling|Holding) in the next 30 min\. \d+ at \d\d:\d\d: .+\.$/.test(hl), hl);
  await sw('hall', false); await open('home'); ok(T + 'hall arrow: off again', await n('.hall') === 0);

  // ---------- 2. free-time bar ----------
  await sw('freebar', true); await open('devices');
  ok(T + 'free-time bar: every device card has a bar or says why it has none', await n('#dvList .ftb') === 12 && await n('#dvList .ftrack[role="img"]') >= 8, await n('#dvList .ftb'));
  ok(T + 'free-time bar: a free device says how long, until when and what takes it; an offline one says it has no bar', await page.evaluate(() => { const nb = nextBooking(dev('a12')), t = [...document.querySelectorAll('#dvList li.panel')].find(li => li.querySelector('a').textContent === dev('a12').name).innerText; return new RegExp(`Free for (\\d+ h )?\\d+ min, until ${hm(nb.a)}, then ${nb.name}`).test(t); }) && /Offline: no free time to show/.test(await page.evaluate(() => [...document.querySelectorAll('#dvList li.panel')].find(li => li.querySelector('a').textContent === dev('i08').name).innerText)));
  await page.click('[data-a="dvSet"][data-v="view:table"]'); await page.waitForTimeout(120);
  ok(T + 'free-time bar: in the table every row has a bar on one shared axis, with its scale in the header', await n('table th.fth .faxis span') === 3 && await n('table td.ftd .ftb.t') === 12 && await page.evaluate(() => new Set([...document.querySelectorAll('td.ftd .ftrack')].filter(e => e.getBoundingClientRect().width).map(e => Math.round(e.getBoundingClientRect().width))).size === 1));
  await page.click('[data-a="dvSet"][data-v="view:cards"]'); await page.waitForTimeout(120);
  ok(T + 'free-time bar: "Show state" gains one agent stale, and then a silent host\'s devices have no bar, only "last known"', (await options()).includes('stale') && await (async () => { await state('stale'); return /Last known: available\. No bar while host-east is not reporting/.test(await page.evaluate(() => [...document.querySelectorAll('#dvList li.panel')].find(li => li.querySelector('a').textContent === dev('a16').name).innerText)); })());
  await state('default'); await sw('freebar', false); await open('devices'); ok(T + 'free-time bar: off again, and the card says "Free" as before', await n('.ftb') === 0 && !(await options()).includes('stale'));

  // ---------- 3. frame age line ----------
  await sw('frameage', true); await open('device/a07');
  ok(T + 'frame age line: under the screen, a sign and "Live", with both clocks', await n('#view .fage.live') === 1 && /Live.*Device clock \d\d:\d\d:\d\d · yours/.test(await txt('#view .fage')), await txt('#view .fage'));
  ok(T + 'frame age line: "Show state" gains behind and frozen', (await options()).join(',').includes('behind,frozen'));
  await state('frozen'); ok(T + 'frame age line: frozen says for how long, under the picture and in the screen\'s header', await n('#view .fage.frozen') === 1 && (await txt('#view .fage')).includes('Frozen for 14 s') && (await txt('section[aria-label="Screen"] .note')).includes('Frozen for 14 s'));
  await state('behind'); ok(T + 'frame age line: behind says by how much', (await txt('#view .fage')).includes('Behind 2 s'));
  await state('default'); await open('device/i08'); ok(T + 'frame age line: an offline device says since when there is no picture', /No picture since \d\d:\d\d/.test(await txt('#view .fage')));
  await sw('frameage', false); await open('device/a07'); ok(T + 'frame age line: off again, with the usual states only', await n('.fage') === 0 && !(await options()).includes('frozen'));

  // ---------- 4. pace band ----------
  await sw('pace', true); await open('run/r2041');
  ok(T + 'pace band: a live run in its tests gets the band, its own line and a verdict in words', await n('#view .pace .pband') === 1 && /^(Slower than usual|On pace|Faster than usual)/.test(await txt('#view .pace')) && /earlier runs had \d+ to \d+ done by then/.test(await txt('#view .pace')), await txt('#view .pace'));
  await open('live');
  ok(T + 'pace band: each running card carries the verdict as one bar; a run still installing says the band starts with its tests', await n('#liveCards .pacemini .pbar') === 2 && /the band starts when its tests start/.test(await txt('#liveCards article:nth-child(3) .pacemini')), await n('#liveCards .pacemini'));
  await sw('pace', false); await open('run/r2041'); ok(T + 'pace band: off again', await n('.pace, .pacemini') === 0);

  // ---------- 5. reason rows ----------
  await sw('reasons', true); await open('run/r2038');
  ok(T + 'reason rows: the run that did not pass lists its reasons, each with its kind, its message and a dot per test', await n('#view .reasons li') === 3 && (await page.locator('#view .reasons .rk7').allInnerTexts()).join(',') === 'Tests failed,Tests failed,Lab problem' && await n('#view .reasons button.rdot') === 3 && /2 tests counted against the pass rate.*1 test not counted/.test(await txt('#view .reasons + p')), await txt('#view .reasons + p'));
  await page.click('#view .reasons button.rdot >> nth=0'); await page.waitForTimeout(200);
  ok(T + 'reason rows: a dot opens its test', page.url().endsWith('/scenarios') && await n('[id^="scn-"][data-open="1"]') === 1);
  await open('run/r2041'); ok(T + 'reason rows: a live run has none', await n('.reasons') === 0);
  await sw('reasons', false); await open('run/r2038'); ok(T + 'reason rows: off again', await n('.reasons') === 0);

  // ---------- 6. replay dots ----------
  await sw('replay', true); await open('assistant/checkout');
  ok(T + 'replay dots: the verdict carries twenty dots and a count, "would have met on N of 20"', await n('#asVerdict .replay .rdots i') === 20 && /Would have met on (\d+) of 20/.test(await txt('#asVerdict .replay')) && +(/Would have met on (\d+)/.exec(await txt('#asVerdict .replay')) || [])[1] === await n('#asVerdict .replay .rdots i.m'), await txt('#asVerdict .replay'));
  if (REAL) { await open('schedule/checkout'); ok(T + 'replay dots: on a schedule\'s page each other schedule on the device carries its own dots', await n('#view .replay.mini .rdots i') === 20 && /Would have met on \d+ of 20/.test(await txt('#view .replay.mini'))); }
  await sw('replay', false); await open('assistant/checkout'); ok(T + 'replay dots: off again', await n('.replay') === 0);

  // ---------- 7. silence ruler ----------
  await sw('silence', true); await open('fleet');
  ok(T + 'silence ruler: each host\'s last hour is a ruled line with its silences as blocks, and a sentence', await n('#view .sruler') === 3 && await n('#view .srl .gap') === 2 && (await page.locator('#view .sruler').allInnerTexts()).join('|').includes('2 gaps in the last hour, the longer 2 min'), (await page.locator('#view .sruler').allInnerTexts()).join(' | '));
  await state('stale'); ok(T + 'silence ruler: a silent host\'s silence is still going, open at its end', await n('#view .srl .gap.open') === 1 && (await page.locator('#view .sruler').allInnerTexts()).join('|').includes('Silent for 14 min now, still going'));
  await state('default'); await sw('silence', false); await open('fleet'); ok(T + 'silence ruler: off again, the heartbeat marks are back', await n('.sruler') === 0 && await n('.beats') === 3);

  // ---------- 8. build shelves ----------
  await sw('shelves', true); await open('build/412-Android');
  const andr = await page.evaluate(() => DEVICES.filter(d => d.plat === 'Android').length);
  ok(T + 'build shelves: a shelf per build, newest on top, the target marked, every Android device a chip on the shelf of the build it runs', (await page.locator('#view .shelf .shl .num').allInnerTexts()).join(',') === '413,412,409,398' && await n('#view .shelf.tgt') === 1 && (await txt('#view .shelf.tgt')).includes('Target') && await n('#view .shelves .shc') === andr && (await txt('#view .shelf:nth-child(4)')).includes(await page.evaluate(() => dev('a14').name)));
  await state('stale'); ok(T + 'build shelves: a device on a silent host is an outline marked "last known"', await n('#view .shc.gone') === await page.evaluate(() => DEVICES.filter(d => d.plat === 'Android' && d.host === 'east').length) && (await txt('#view .shc.gone')).includes('last known'));
  await state('default'); await sw('shelves', false); await open('build/412-Android'); ok(T + 'build shelves: off again', await n('.shelves') === 0);

  // ---------- 9. noise band ----------
  await sw('noise', true); await open('analytics');
  ok(T + 'noise band: the pass rate sits in a band that is wide on thin days; the day below its band changes shape and says so', await n('#view .nband .nb') === 1 && await n('#view .nband .np') === 30 && await n('#view .nband .np.out') === 1 && (await txt('#view .nband')).includes('lower than usual'));
  await sw('noise', false); await open('analytics'); ok(T + 'noise band: off again', await n('.nband') === 0);

  // ---------- 10. episode lines ----------
  await sw('episodes', true); await open('activity');
  const note = await txt('#view .ph .note'), m = /(\d+) events folded into (\d+) lines/.exec(note);
  ok(T + 'episode lines: repeats fold into one line with a count and a span; open ones are on top', !!m && +m[2] < +m[1] && await n('#view .episodes li') === +m[2] && await page.evaluate(() => { const li = [...document.querySelectorAll('.episodes li')], k = li.findIndex(l => !l.classList.contains('open')); return k > 0 && li.slice(k).every(l => !l.classList.contains('open')); }) && /missed 3 heartbeats/.test(await txt('#view .episodes')), note);
  await sw('episodes', false); await open('activity'); ok(T + 'episode lines: off again', await n('.episodes') === 0);

  // ---------- 11. sideways crumbs ----------
  await sw('crumbs', true); await open('device/a12');
  ok(T + 'sideways crumbs: the last crumb is a button that names the device, with previous, next and "2 of 12"', await n('#crumbs .scb[aria-expanded="false"]') === 1 && (await txt('#crumbs .scb')).includes(await page.evaluate(() => dev('a12').name)) && (await txt('#crumbs .scp')) === '2 of 12');
  await page.click('#crumbs .scb'); await page.waitForTimeout(80);
  ok(T + 'sideways crumbs: it opens the siblings, each with its sign, with focus in the filter', await page.getAttribute('#crumbs .scb', 'aria-expanded') === 'true' && await page.isVisible('#scMenu') && await n('#scMenu li .st') === 12 && await page.evaluate(() => document.activeElement.id === 'scQ'));
  await page.keyboard.type('ios'); await page.waitForTimeout(60);
  ok(T + 'sideways crumbs: typing filters the list', await page.evaluate(() => [...document.querySelectorAll('#scMenu li')].filter(l => !l.hidden).length === DEVICES.filter(d => d.name.toLowerCase().includes('ios')).length));
  await page.keyboard.press('Escape'); await page.waitForTimeout(60);
  ok(T + 'sideways crumbs: Escape closes it and gives focus back to the crumb', !(await page.isVisible('#scMenu')) && await page.evaluate(() => document.activeElement.classList.contains('scb')) && await page.getAttribute('#crumbs .scb', 'aria-expanded') === 'false');
  await page.click('#crumbs .scp a >> nth=1'); await page.waitForTimeout(150);
  ok(T + 'sideways crumbs: next goes to the next device', page.url().endsWith('#/device/' + await page.evaluate(() => DEVICES[2].id)) && (await txt('#crumbs .scp')) === '3 of 12');
  await open('run/r2038'); ok(T + 'sideways crumbs: a run page has them too', await n('#crumbs .scb') === 1);
  await sw('crumbs', false); await open('device/a12'); ok(T + 'sideways crumbs: off again', await n('#crumbs .scb') === 0 && await n('#crumbs [aria-current="page"]') === 1);

  // ---------- 12. ageing ladder ----------
  await sw('ageing', true); await open('fleet');
  ok(T + 'ageing ladder: the fleet page shows the three steps, and "Show state" gains late and lost', await n('#view .ladder li') === 3 && (await options()).includes('late') && (await options()).includes('lost'));
  for (const [s, w] of [['late', 'Late'], ['stale', 'Last known'], ['lost', 'Lost']]) { await state(s); ok(T + `ageing ladder: "${s}" lights step "${w}", and host-east's row says so`, (await txt('#view .ladder li.cur')).includes(w) && await n('#view .ladder li[aria-current="step"]') === 1 && (s === 'stale' || (await txt('#view tbody tr:nth-child(3)')).includes(w + ':'))); }
  await state('default'); await open('home'); await state('stale');
  ok(T + 'ageing ladder: the notice on the home page says which step the silent host is on', await n('.callout.warn .ladder.compact li.cur') === 1 && (await txt('.callout.warn .ladder li.cur')).includes('Last known'));
  await state('default'); await sw('ageing', false); await open('fleet'); ok(T + 'ageing ladder: off again', await n('.ladder') === 0 && !(await options()).includes('late'));

  // ---------- 13. morning answer ----------
  await sw('morning', true); await page.setViewportSize({ width: 375, height: 800 }); await open('home'); await page.waitForTimeout(200);
  ok(T + 'morning answer: on a phone the home opens with one sentence and only the exceptions, each with its action', await page.isVisible('#view .morning') && /^This morning \d+ of 12 devices fine\. /.test(await txt('#view .morning')) && await n('#view .morning li') === await n('section[aria-labelledby="attH"] li') && await n('#view .morning li a.btn') === await n('#view .morning li') && await page.evaluate(() => { const m = document.querySelector('.morning').getBoundingClientRect().top, h = document.querySelector('.hero, .split').getBoundingClientRect().top; return m < h; }), await txt('#view .morning'));
  ok(T + 'morning answer: the number of things it says need you is the number it lists', await page.evaluate(() => { const m = /(\d+)\s+things?\s+needs?\s+you/.exec(document.querySelector('.morning').textContent); return !!m && +m[1] === document.querySelectorAll('.morning li').length; }), await txt('#view .morning p.strong'));
  ok(T + 'morning answer: the page does not scroll sideways', await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await page.setViewportSize({ width: 1380, height: 900 }); await page.waitForTimeout(200);
  ok(T + 'morning answer: on a wide screen it is not used: the picture is the answer there', !(await page.isVisible('#view .morning')));
  await sw('morning', false); await page.setViewportSize({ width: 375, height: 800 }); await open('home'); ok(T + 'morning answer: off again', await n('.morning') === 0);
  await page.setViewportSize({ width: 1380, height: 900 });

  // ---------- the switches travel with the Idea list ----------
  if (PAGE === 'full-app.html') { await sw('shelves', true); await open('build/412-Android'); await page.selectOption('#conceptSel', 'plate'); await page.waitForTimeout(400);
    ok(T + 'a component idea that is switched on stays on when the idea is switched (Observatory to Well plate)', page.url().includes('plate.html') && /[?&]ci=[^#]*shelves/.test(page.url()) && await page.evaluate(() => S.ci.shelves === true) && await n('#view .shelves') === 1, page.url().split('/').pop()); }
  await ctx.close();
}
// ---------- every component's screen at 320 px, with text at 100% and at 200%: nothing scrolls sideways ----------
const EDGE = [['home', 'hall'], ['devices', 'freebar'], ['device/a07', 'frameage'], ['run/r2041', 'pace'], ['live', 'pace'], ['run/r2038', 'reasons'], ['assistant/checkout', 'replay'], ['schedule/checkout', 'replay'], ['fleet', 'silence'], ['build/412-Android', 'shelves'], ['analytics', 'noise'], ['activity', 'episodes'], ['device/a12', 'crumbs'], ['run/r2038', 'crumbs'], ['fleet', 'ageing'], ['home', 'morning'], ['ideas', '']];
for (const PAGE of PAGES) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' }), page = await ctx.newPage(), over = [];
  page.on('pageerror', e => errors.push(PAGE + ': ' + e.message));
  for (const [r, k] of EDGE) {
    await page.goto(pathToFileURL(path.join(DIR, PAGE)).href + (k ? '?ci=' + k : '') + '#/' + r); await page.waitForTimeout(110);
    for (const big of [false, true]) { await page.evaluate(b => { document.documentElement.style.fontSize = b ? '200%' : ''; }, big); await page.waitForTimeout(70); const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) over.push(`${r} +${k} at ${big ? 200 : 100}%: ${o}px`); }
    await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    if (k === 'crumbs') { await page.click('#crumbs .scb'); await page.waitForTimeout(60); const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) over.push(`${r}, crumb menu open: ${o}px`); }
  }
  ok(`[${PAGE.replace('.html', '')}] at 320 px, with text at 100% and 200%, no component's screen scrolls sideways (${EDGE.length} screens)`, !over.length, over.join('; '));
  await ctx.close();
}
// ---------- forced colours (contrast themes), dark and light palette: data drawn with boxes keeps its fills ----------
{ const PAGE = PAGES[PAGES.length - 1], CLEAR = ['rgba(0, 0, 0, 0)', 'transparent'], base = pathToFileURL(path.join(DIR, PAGE)).href + '?ci=freebar-pace-reasons-replay-silence-shelves-noise-ageing#/';
  for (const scheme of ['dark', 'light']) {
    const ctx = await browser.newContext({ viewport: { width: 1380, height: 900 }, colorScheme: scheme, forcedColors: 'active', reducedMotion: 'reduce' }), page = await ctx.newPage(), F = `[forced colours, ${scheme} palette] `;
    page.on('pageerror', e => errors.push(PAGE + ': ' + e.message));
    const css = (sel, prop) => page.evaluate(([sel, prop]) => { const e = document.querySelector(sel); return e ? getComputedStyle(e)[prop] : 'missing'; }, [sel, prop]);
    await page.goto(base + 'home'); await page.waitForTimeout(120);
    const canvas = await page.evaluate(() => { const e = document.createElement('i'); e.style.cssText = 'forced-color-adjust:none;background:Canvas'; document.body.appendChild(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; });
    const kept = async (route, sel, prop) => { await page.goto(base + route); await page.waitForTimeout(140); const v = await css(sel, prop || 'backgroundColor'); return v !== 'missing' && !CLEAR.includes(v) && v !== canvas && v !== 'none'; };
    ok(F + 'free-time bar: free time keeps its fill and a booking its hatching', await kept('devices', '.ftrack .fr') && await kept('devices', '.ftrack .bk', 'backgroundImage'));
    ok(F + 'pace band on a live card, reason rows, replay dots, silence ruler and noise band keep their marks', await kept('live', '.pbar .rng') && await kept('run/r2038', '.rdot i') && await kept('assistant/checkout', '.rdots i.m') && await kept('fleet', '.srl .gap') && await kept('analytics', '.nband .np.out'));
    await page.goto(base + 'build/412-Android'); await page.waitForTimeout(140);
    ok(F + 'build shelves: a chip keeps a border, so it does not dissolve into the page', await css('.shc', 'borderTopStyle') === 'solid');
    await page.goto(base + 'fleet'); await page.waitForTimeout(120); await page.evaluate(() => { S.demo.fleet = 'late'; redraw(); }); await page.waitForTimeout(100);
    ok(F + 'ageing ladder: the current step has an outline', await css('.ladder li.cur', 'outlineStyle') === 'solid');
    await ctx.close();
  } }
console.log(errors.length ? 'PAGE ERRORS\n' + [...new Set(errors)].join('\n') : 'no page errors');
console.log(`components: ${passes} passed, ${fails} failed`);
await browser.close();
process.exit(fails || errors.length ? 1 : 0);
