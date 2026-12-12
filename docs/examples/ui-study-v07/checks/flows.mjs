// Interaction checks for v06. Each check prints PASS/FAIL with what was observed.
//   node flows.mjs            (opens ../full-app.html straight from disk; no server needed)
// Needs playwright-core; point PW_FROM at a folder that has it in node_modules if yours is elsewhere.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const U = process.env.BASE || pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'full-app.html')).href;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1380, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
let fails = 0, passes = 0;
const ok = (name, cond, seen) => { cond ? passes++ : fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (seen !== undefined ? '  [' + String(seen).replace(/\s+/g, ' ').slice(0, 120) + ']' : '')); };
const open = async h => { await page.goto(U + '#/' + h); await page.waitForTimeout(150); };
const n = sel => page.locator(sel).count();
const vstate = () => page.getAttribute('#asVerdict .verdict', 'data-state');
const vtext = () => page.innerText('#asVerdict .hl');
const vall = () => page.innerText('#asVerdict');
const setTime = async (i, t) => { await page.fill(`[data-k="asT${i}"]`, t); await page.dispatchEvent(`[data-k="asT${i}"]`, 'change'); await page.waitForTimeout(60); };
const MARK = '#rtSpec button[data-a="rtOpen"]';

// ---------- home: the sky chart of v04 is the picture you land on ----------
await open('home');
ok('home opens on the sky chart: a ring per host and a node per device', await n('#dialBox svg.sky') === 1 && await n('#dialBox .ring') === 3 && await n('#dialBox a[href^="#/device/"]') === 12, `${await n('#dialBox .ring')} rings, ${await n('#dialBox a[href^="#/device/"]')} nodes`);
const picWidth = () => page.evaluate(() => Math.round(document.querySelector('#dialBox svg').getBoundingClientRect().width));
ok('the sky chart is the size it had in v04: 440 px at most', await picWidth() <= 440 && await picWidth() >= 400, await picWidth() + ' px');
ok('the hub shows the number of free devices', (await page.textContent('#dialBox .hubn')) === '7');
ok('a free device says how long it stays free, and a device in use carries its run as an arc', (await page.getAttribute('#dialBox a[href="#/device/a12"]', 'aria-label')).includes('free until 14:00') && await n('#dialBox .d-arc') === 3, await page.getAttribute('#dialBox a[href="#/device/a12"]', 'aria-label'));
ok('the week under the picture shows a clash on Friday and Tuesday', await n('#weekBox button.clash') === 2 && (await page.innerText('#weekBox button >> nth=1')).includes('Clash'), (await page.innerText('#weekBox p')));
await page.selectOption('#demoState', 'stale'); await page.waitForTimeout(100);
ok('state "one agent stale" on the sky chart: that host\'s three devices are hollow, and the page says why', await n('#dialBox .d-stale') === 3 && (await page.innerText('.callout.warn')).includes('last known'));
ok('one agent stale: the hub and the big number count only devices that are reporting (5, not 7), and the silent host is first under "Needs attention"', (await page.textContent('#dialBox .hubn')) === '5' && (await page.innerText('.lit .big')).trim().startsWith('5') && (await page.innerText('section[aria-labelledby="attH"] li >> nth=0')).includes('host-east has not reported') && (await page.innerText('.lit')).includes('3 not reporting'), (await page.innerText('.lit .big')).replace(/\s+/g, ' '));
ok('one agent stale: a run on that host is marked last known in the list', (await page.innerText('#homeRuns')).includes('installing, last known'));
await page.selectOption('#demoState', 'first'); await page.waitForTimeout(100);
ok('state "first run": an empty sky chart with the next step', await n('#dialBox .ring') === 3 && await n('#dialBox a') === 0 && (await page.innerText('.empty')).includes('The sky is empty'));
await page.selectOption('#demoState', 'default'); await page.waitForTimeout(80);

// ---------- home: the day as a dial is the picture's second face, at the same size ----------
await page.click('[data-a="dlFace"][data-v="day"]'); await page.waitForTimeout(120);
ok('the dial is no larger than the sky chart', await n('#dialBox svg.dial') === 1 && await picWidth() <= 440, await picWidth() + ' px');
ok('the dial has a ring and a node on the hand for every device', await n('#dialBox .ring') === 12 && await n('#dialBox a[href^="#/device/"]') === 12, `${await n('#dialBox .ring')} rings, ${await n('#dialBox a[href^="#/device/"]')} nodes`);
ok('every arc is a link with words for a screen reader', await n('#dialBox a[aria-label]') >= 40 && (await page.getAttribute('#dialBox a:has(.arc.live) >> nth=0', 'aria-label')).includes('running now'), await page.getAttribute('#dialBox a:has(.arc.live) >> nth=0', 'aria-label'));
ok('running runs are drawn up to the hand and on beyond it, dashed', await n('#dialBox .arc.live') === 3 && await n('#dialBox .arc.rest') === 3);
ok('a scheduled run is drawn at its usual length, then its slow-day tail', await n('#dialBox .arc.due') > 5 && await n('#dialBox .arc.due') === await n('#dialBox .arc.duetail'));
ok('today has no clash, so nothing is marked on the bezel', await n('#dialBox .m-lens') === 0);
ok('every device on the hand is also a full-size chip under the dial, in ring order', await n('#handBox a.wdev') === 12 && await page.evaluate(() => [...document.querySelectorAll('#handBox a.wdev')].every(a => { const b = a.getBoundingClientRect(); return b.width >= 24 && b.height >= 24; })) && (await page.getAttribute('#handBox a.wdev >> nth=1', 'aria-label')).includes('free until 14:00'));
await page.click('#weekBox button >> nth=1'); await page.waitForTimeout(120);
ok('picking Friday redraws the dial for that day: no hand, the clash marked on the ring and on the bezel', (await page.innerText('#dialH')).includes('Fri 04') && await n('#dialBox .hand') === 0 && await n('#dialBox .hit.clash') === 1 && await n('#dialBox .m-lens') === 1, await page.getAttribute('#dialBox a:has(.m-lens)', 'aria-label'));
ok('the bezel mark links to the assistant for the schedule that can fix it', /#\/assistant\/(checkout|rc)/.test(await page.getAttribute('#dialBox a:has(.m-lens)', 'href')));
await page.click('[data-a="dlDay"][data-v="0"] >> nth=0'); await page.waitForTimeout(100);
await page.click('[data-a="dlRings"][data-v="hosts"]'); await page.waitForTimeout(100);
ok('a ring per host: three rings, each with its free count on the hand', await n('#dialBox .ring') === 3 && (await page.locator('#dialBox .n-num').allTextContents()).join(',') === '3,2,2', (await page.locator('#dialBox .n-num').allTextContents()).join(','));
await page.click('[data-a="dlRings"][data-v="devices"]');
await page.selectOption('#demoState', 'stale'); await page.waitForTimeout(100);
ok('state "one agent stale" on the dial: that host\'s three devices are hollow on the hand, and the hub counts 5', await n('#dialBox .n-stale') === 3 && (await page.textContent('#dialBox .hubn')) === '5');
await page.selectOption('#demoState', 'default'); await page.waitForTimeout(80);
await page.click('[data-a="dlFace"][data-v="now"]'); await page.waitForTimeout(100);
await page.click('#weekBox button >> nth=1'); await page.waitForTimeout(120);
ok('from the sky chart, picking a day in the week turns the picture to the dial for that day', await n('#dialBox svg.dial') === 1 && (await page.innerText('#dialH')).includes('Fri 04') && await n('#dialBox .m-lens') === 1);
await page.click('[data-a="dlFace"][data-v="now"]'); await page.waitForTimeout(100);
ok('"Right now" turns it back to the sky chart, on today', await n('#dialBox svg.sky') === 1 && (await page.innerText('#dialH')).includes('right now') && (await page.getAttribute('#weekBox button >> nth=0', 'aria-pressed')) === 'true');
ok('the clash is in "Needs attention", worded from the engine, with the eclipse', await page.evaluate(() => [...document.querySelectorAll('#attH')].length === 1 && [...document.querySelectorAll('section[aria-labelledby="attH"] li')].some(li => li.querySelector('.ecl .lens') && /Release candidate is usually still on Android 07/.test(li.textContent))));

// ---------- the engine: one overlap, judged the same from both sides ----------
ok('the same overlap is a clash from both schedules\' points of view', await page.evaluate(() => evaluate(planOf(sched('rc')), true).state + '/' + evaluate(planOf(sched('checkout')), true).state) === 'clash/clash');
ok('shorten the first run so it usually ends in time: both sides now say tail risk', await page.evaluate(() => { const s = sched('rc'), keep = s.p50; s.p50 = 78; const r = evaluate(planOf(sched('rc')), true).state + '/' + evaluate(planOf(sched('checkout')), true).state; s.p50 = keep; return r; }) === 'tail/tail');
ok('the home dial and the assistant agree on which days clash', await page.evaluate(() => weekAhead().filter(w => w.state === 'clash').map(w => w.D).join(',') === [...evaluate(planOf(sched('rc')), true).days].sort().join(',')));

// ---------- the eclipse (assistant) ----------
await open('assistant/nightly');
ok('assistant starts clear: two discs apart, no overlap drawn', await vstate() === 'clear' && await n('#asVerdict .eclbig .lens') === 0 && await n('#asVerdict .eclbig circle') === 2, await vtext());
const gap = () => page.evaluate(() => { const c = document.querySelectorAll('#asVerdict .eclbig circle.a, #asVerdict .eclbig circle.b'); return +c[1].getAttribute('cx') - +c[0].getAttribute('cx'); });
await setTime(1, '13:30');
ok('13:30 clashes with the 14:00 schedule: the discs overlap', await vstate() === 'clash' && await n('#asVerdict .eclbig .lens') === 1, await vtext());
const g1 = await gap(); await setTime(1, '13:55'); const g2 = await gap();
ok('a longer clash pushes the discs further together', g2 < g1, `centres ${g1.toFixed(1)} apart at 13:30, ${g2.toFixed(1)} at 13:55`);
await setTime(1, '13:30');
ok('the banner still gives the count and the words beside the picture', (await page.textContent('#asVerdict .count')).replace(/\s/g, '') === '4/6' && /4 of 6\sdevices clash/.test(await vtext()), (await page.textContent('#asVerdict .count')) + ' | ' + (await vtext()));
ok('the banner carries the week as seven small eclipses', await n('#asVerdict .week span') === 7 && (await page.getAttribute('#asVerdict .week', 'aria-label')).includes('Fri 04 clash'), await page.getAttribute('#asVerdict .week', 'aria-label'));
ok('save is disabled in a clash, with the reason beside it', await page.isDisabled('[data-a="asApply"]') && (await page.innerText('#asFoot')).includes('Resolve'), await page.innerText('#asFoot'));
ok('day buttons carry the eclipse and the word', await n('#asDays button.clash .ecl .lens') > 0, await n('#asDays button.clash') + ' days');
ok('the grid hatches the overlap', await n('#asGrid .bk.hit') > 0);
ok('fixes are offered', await n('#asSugg [data-a="asUse"]') > 0, await page.innerText('#asSugg li >> nth=0'));
await setTime(1, '13:00');
ok('13:00 clashes only on the two days a longer run is on the device', await vstate() === 'clash' && (await vtext()).includes('2 of 7 days'), await vtext());
await setTime(1, '15:00');
ok('back-to-back (starts as the other ends) is clear', await vstate() === 'clear', await vtext());
await setTime(1, '21:45');
ok('21:45 is a tail risk: the discs touch', await vstate() === 'tail' && await n('#asVerdict .eclbig .touch') === 1 && await n('#asVerdict .eclbig .lens') === 0, await vtext());
ok('save is allowed in tail risk', !(await page.isDisabled('[data-a="asApply"]')));
await page.click('[data-k="asTail"]'); await page.waitForTimeout(80);
ok('with the amber state off, the same plan is a clash', await vstate() === 'clash', await vtext());
await page.click('[data-k="asTail"]'); await page.waitForTimeout(80);
await setTime(1, '07:00');
ok("a schedule's own fires are checked against each other (06:30 and 07:00)", await vstate() === 'clash' && (await vall()).includes('its own 06:30 fire'));
await setTime(1, '21:15');
await page.focus('#asGrid [data-fire="1"]'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60);
ok('an arrow key moves a fire 5 min and keeps focus', (await page.inputValue('[data-k="asT1"]')) === '21:20' && await page.evaluate(() => document.activeElement.dataset.fire === '1'));
const box = await page.locator('#asGrid [data-fire="1"]').first().boundingBox();
await page.mouse.move(box.x + 3, box.y + 5); await page.mouse.down(); await page.mouse.move(box.x - 200, box.y + 5, { steps: 6 });
const mid = await vstate(); await page.mouse.up(); await page.waitForTimeout(60);
ok('dragging a fire changes its time and recomputes while dragging', (await page.inputValue('[data-k="asT1"]')) !== '21:20', (await page.inputValue('[data-k="asT1"]')) + ', state during the drag: ' + mid);
await page.fill('[data-k="asT0"]', '25:99'); await page.dispatchEvent('[data-k="asT0"]', 'change'); await page.waitForTimeout(60);
ok('a wrong time is refused with a message', (await page.innerText('#toasts')).includes('21:15'));
for (const id of ['a07', 'a12', 'a14', 'i03', 'i06', 'a16']) { await page.click(`[data-k="asD${id}"]`); await page.waitForTimeout(40); }
ok('no devices picked has its own state: one dashed disc', await vstate() === 'none' && await n('#asVerdict .eclbig .dash') === 1, await vtext());
await open('assistant/locale');
ok('a schedule with no finished runs says "not measured"', await vstate() === 'unmeasured', await vtext());
await open('assistant/rc');
ok('the assistant opens on the first day that has a fire', (await page.getAttribute('#asDays button[aria-pressed="true"]', 'data-v')) === '1' && await n('#asGrid .bk.ours') > 0);
ok('the whole day fits the column at desktop width, and the axis ends on 24:00', await page.evaluate(() => { const s = document.querySelector('#asGrid .scroll-x'); return s.scrollWidth <= s.clientWidth && document.querySelector('#asGrid .axis span:last-child').textContent === '24:00'; }));
for (const m of ['ask', 'capacity', 'forecast']) { await page.click(`[data-a="asMode"][data-v="${m}"]`); await page.waitForTimeout(60); ok('assistant mode ' + m + ' renders', await n('#view .panel') > 1); }
await open('schedules');
ok('the schedule list shows each schedule\'s week as an eclipse and words', await n('#scRows .ecl') === 4 && await n('#scRows .ecl .lens') === 2, (await page.locator('#scRows .st:has(.ecl)').allInnerTexts()).join(' | '));

// ---------- constellations (run page) ----------
await open('run/r2038');
ok('the run is drawn as stars: one per scenario, one constellation per feature', await n(MARK) === 40 && await n('#rtSpec .con') === 5, `${await n(MARK)} stars in ${await n('#rtSpec .con')} constellations`);
ok('the two failures and the one that could not run stand out, with their numbers', await n('#rtSpec button.star.failed') === 2 && await n('#rtSpec button.star.broken') === 1 && (await page.locator('#rtSpec .star .num').allInnerTexts()).join(',') === '24,33,34', (await page.locator('#rtSpec .star .num').allInnerTexts()).join(','));
ok('a slower scenario is a bigger star', await page.evaluate(() => { const s = [...document.querySelectorAll('#rtSpec .star')], w = e => e.getBoundingClientRect().width; return w(s[23]) > w(s[0]); }));
await page.click(MARK + ' >> nth=32'); await page.waitForTimeout(150);
ok('a star opens its scenario', await n('#scn-s32[data-open="1"]') === 1, page.url().split('#')[1]);
await open('run/r2038');
await page.click('[data-a="rtShape"][data-v="bars"]'); await page.waitForTimeout(100);
ok('the bars are one click away, for comparing durations', await n('#rtSpec .spectrum button') === 40);
ok('bars: a failed bar carries a dot beyond its end, so it is not told from a passed one by colour alone', await page.evaluate(() => { const dot = sel => [...document.querySelectorAll(sel)].map(e => getComputedStyle(e, '::before').content); return dot('#rtSpec .spectrum button.failed').length === 2 && dot('#rtSpec .spectrum button.failed').every(c => c !== 'none' && c !== 'normal') && dot('#rtSpec .spectrum button.passed').every(c => c === 'none' || c === 'normal'); }));
await page.click('[data-a="rtShape"][data-v="stars"]'); await page.waitForTimeout(100);
ok('the overview shows the same sky over the last five runs and names the flaky test', await n('.nights li') === 5 && (await page.innerText('.nights p')).includes('flaky test') && (await page.innerText('.nights p')).includes('Scenario 24'), await page.innerText('.nights p'));
ok('the overview names the first failure', (await page.innerText('.callout.bad')).includes('Pay with a saved card'));
await page.click('[data-a="rtOpenFail"]'); await page.waitForTimeout(150);
ok('"open the scenario" expands it with its steps', await n('.scn[data-open="1"] .steps li') === 5);
await page.click('.scn[data-open="1"] [data-a="rtLine"]'); await page.waitForTimeout(200);
ok('"open log at line" lands on the highlighted line, in view', await page.evaluate(() => { const e = document.querySelector('#L238.hit'), b = document.querySelector('#logBox'); if (!e) return false; const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(); return r.top >= q.top && r.bottom <= q.bottom; }));
await page.fill('[data-k="rtLq"]', 'order-confirmation'); await page.waitForTimeout(100);
ok('log search filters and keeps focus in the box', await n('#logBox li') === 1 && await page.evaluate(() => document.activeElement.dataset.k === 'rtLq'));
await open('run/r2038/cinema');
ok('cinema opens on the failing scenario at the failure frame', await n('.frame .hl') === 1 && (await page.inputValue('#cineS')) === 's23');
await open('run/r2041/scenarios');
ok('a live run fills its sky in as it goes: one star running, the rest not started yet', await n('#rtSpec button.star.running') === 1 && await n('#rtSpec button.star.pending') > 0);
ok('a live run is under "Live runs" in the navigation', (await page.getAttribute('.side [data-nav="live"]', 'aria-current')) === 'page' && (await page.getAttribute('.side [data-nav="history"]', 'aria-current')) === null);

// ---------- devices ----------
await open('devices');
ok('every free device says how long it stays free', await n('#dvList li.panel:has-text("Free")') === 7 && (await page.innerText('#dvList li.panel:has-text("Android 12")')).includes('until 14:00, then Checkout regression'));
await page.fill('[data-k="dvQ"]', 'tablet'); await page.waitForTimeout(80);
ok('device search narrows the list and keeps focus', await n('#dvList li.panel') === 2 && await page.evaluate(() => document.activeElement.dataset.k === 'dvQ'));
await page.fill('[data-k="dvQ"]', 'zzz'); await page.waitForTimeout(80);
ok('no match shows a filtered-empty state with a way out', await n('#dvList [data-a="dvClear"]') === 1);
await page.click('[data-a="dvClear"]'); await page.click('[data-a="dvSet"][data-v="view:table"]'); await page.waitForTimeout(80);
await page.click('[data-a="dvSort"][data-v="battery"]'); await page.waitForTimeout(80);
ok('the table sorts and reports aria-sort', (await page.getAttribute('th:has([data-v="battery"])', 'aria-sort')) === 'ascending');
await page.click('[data-a="dvSet"][data-v="view:cards"]');
await open('device/a07');
await page.selectOption('[data-k="devGo"]', 'i06'); await page.waitForTimeout(150);
ok('the device page has a switcher, grouped by host', page.url().endsWith('#/device/i06') && await n('[data-k="devGo"] optgroup') === 3, page.url().split('#')[1]);
// ---------- runner, dialogs ----------
await open('runner');
await page.fill('#rnTags', '@checkout adn @smoke'); await page.waitForTimeout(80);
ok('a bad tag expression is explained and blocks start', (await page.innerText('#tagPrev')).includes('adn') && await page.isDisabled('#rnStart'));
await page.fill('#rnTags', '@smoke and not @wip'); await page.waitForTimeout(80);
ok('a good expression shows a real match count', /Matches \d+ of 40/.test(await page.innerText('#tagPrev')), await page.innerText('#tagPrev'));
await page.click('[data-k="rnvarsWholesale"]'); await page.waitForTimeout(80);
ok('the fan-out hint follows the selection', (await page.innerText('#fanOut')).includes('4') && (await page.innerText('#rnStart')).includes('4'));
await open('schedules');
await page.click('[data-a="confirmDel"] >> nth=0'); await page.waitForTimeout(100);
ok('schedule delete asks first and names the schedule', (await page.innerText('#dlg')).includes('Nightly smoke') && await page.evaluate(() => document.querySelector('#dlg').open));
await page.keyboard.press('Escape'); await page.waitForTimeout(80);
ok('Escape closes the dialog', !(await page.evaluate(() => document.querySelector('#dlg').open)));
await page.keyboard.press('Control+k'); await page.keyboard.type('ios 08'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
ok('the search palette jumps to a device by name', page.url().endsWith('#/device/i08'));
await open('fleet'); await page.click('[data-a="rollout"]'); await page.click('[data-a="roStart"]'); await page.waitForTimeout(6500);
ok('the agent update drains the busy host first and finishes', (await page.innerText('#dlg')).includes('No runs were lost'));
await page.click('#dlg [data-a="closeDlg"] >> nth=-1');

// ---------- component ideas: the launch arc, the loom, the ripples ----------
await open('ideas');
ok('the component ideas page draws all three from real data', await n('#view .larc') === 4 && await n('#view .loom') === 2 && await n('#view .rip') === 3, `${await n('#view .larc')} arcs, ${await n('#view .loom')} looms, ${await n('#view .rip')} ripples`);
ok('the ripples judge the three examples as the engine does: clash, tail risk, clear', (await page.locator('#view .rip .stone.two').evaluateAll(e => e.map(x => x.classList[2]))).join(',') === 'clash,tail,clear');
ok('the launch arc shows where each run is: a craft on three, none on the queued one', await n('#view .larc .craft') === 3 && (await page.getAttribute('#view .larc >> nth=0', 'aria-label')).includes('executing, in progress'), await page.getAttribute('#view .larc >> nth=0', 'aria-label'));
ok('the loom ties each knot on the thread of the device that did not pass, and says who in words', await n('#view .loom .knot') === 3 && await n('#view .loom .snag') === 1 && (await page.getAttribute('#view .loom >> nth=1', 'aria-label')).includes('Android 12 failed in 2; iOS 03 could not run in 1. The other device passed every time') && await page.evaluate(() => { const l = document.querySelectorAll('#view .loom')[1], xs = [...l.querySelectorAll('.knot')].map(k => k.getAttribute('cx')); return xs.length === 2 && xs[0] === xs[1] && l.querySelector('.snag').getAttribute('x') !== String(+xs[0] - 5); }), await page.getAttribute('#view .loom >> nth=1', 'aria-label'));
await open('schedule/checkout');   /* the latest fire is the row that is open when the page loads */
ok('the schedule\'s own record of that fire names the same device as the loom', (await page.innerText('.scn[data-open="1"] .body')).split('\n').join(' ').includes('Android 12 Failed'), (await page.innerText('.scn[data-open="1"] .body')).replace(/\s+/g, ' ').slice(0, 110));
await open('ideas');
await page.click('[data-k="ciarc"]'); await open('live');
ok('switch on the arc: live run cards show it in place of the four words', await n('#liveCards .larc') === 3);
await open('ideas'); await page.click('[data-k="ciarc"]'); await page.click('[data-k="ciloom"]'); await open('schedule/checkout');
ok('switch on the loom: a schedule\'s page shows its history as cloth', await n('#view .loom') === 1 && (await page.innerText('#view')).includes('woven'));
await open('ideas'); await page.click('[data-k="ciloom"]'); await page.click('[data-k="ciripples"]'); await open('assistant/rc');
ok('switch on the ripples: the verdict banner draws the stones, and the second one is inside the first one\'s ripple', await n('#asVerdict .ripples') === 1 && await n('#asVerdict .ripples .stone.two.clash') === 1 && await n('#asVerdict .eclbig circle') === 0);
await open('ideas'); await page.click('[data-k="ciripples"]'); await open('assistant/rc');
ok('switch it off again: the eclipse is back', await n('#asVerdict .eclbig .lens') === 1 && await n('#asVerdict .ripples') === 0);

// ---------- theme and states ----------
const before = await page.evaluate(() => document.documentElement.dataset.theme); await page.click('#themeBtn');
ok('the theme button switches theme', await page.evaluate(b => document.documentElement.dataset.theme !== b, before));
for (const v of ['home', 'devices', 'fleet', 'builds', 'live', 'schedules', 'runner', 'device/a07', 'run/r2038/cinema', 'assistant/nightly']) {
  await open(v); const opts = await page.$$eval('#demoState option', o => o.map(x => x.value).filter(x => x !== 'default'));
  for (const o of opts) { await page.selectOption('#demoState', o); await page.waitForTimeout(80); ok(`state "${o}" of ${v} renders`, await n('#view > *') > 0); }
  await page.selectOption('#demoState', 'default');
}
// ---------- the Idea control ----------
await open('ideas'); await page.click('[data-k="ciloom"]');
await open('run/r2038'); if ((await page.getAttribute('html', 'data-theme')) !== 'light') await page.click('#themeBtn');
/* v07: the list groups the ideas, "New in v07" first; v06's five keep their order, Observatory and Greenhouse first, under "From v06" */
ok('the Idea control lists the new ideas first, then the five from v06 in their order, Observatory and Greenhouse first', await page.evaluate(() => { const g = [...document.querySelectorAll('#conceptSel optgroup')]; return g.length === 2 && g[0].label === 'New in v07' && g[0].querySelectorAll('option').length === 4 && g[1].label === 'From v06' && [...g[1].querySelectorAll('option')].map(o => o.textContent).join(',') === 'Observatory,Greenhouse,Hive,Sonar,Weather station'; }), (await page.locator('#conceptSel option').allTextContents()).join(','));
await Promise.all([page.waitForNavigation(), page.selectOption('#conceptSel', 'greenhouse')]); await page.waitForTimeout(300);
ok('switching to Greenhouse keeps the screen, the theme and the component idea that was switched on', page.url().includes('greenhouse.html') && page.url().endsWith('#/run/r2038') && (await page.getAttribute('html', 'data-theme')) === 'light' && await n('#rtSpec .tray') === 5 && await page.evaluate(() => S.ci.loom === true && S.ci.arc === false), page.url().split('/').pop());
await Promise.all([page.waitForNavigation(), page.selectOption('#conceptSel', 'observatory')]); await page.waitForTimeout(300);
ok('and back to Observatory, the same way', page.url().includes('full-app.html') && page.url().endsWith('#/run/r2038') && (await page.getAttribute('html', 'data-theme')) === 'light' && await n('#rtSpec button.star') === 40 && await page.evaluate(() => S.ci.loom === true), page.url().split('/').pop());
console.log(errors.length ? 'PAGE ERRORS\n' + [...new Set(errors)].join('\n') : 'no page errors');
console.log(`v06: ${passes} passed, ${fails} failed`);
await browser.close();
process.exit(fails || errors.length ? 1 : 0);
