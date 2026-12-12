// Interaction checks for the four further ideas in v06.   node flows-ideas.mjs greenhouse|hive|sonar|weather
// (The Observatory suite is flows.mjs.) Opens the page straight from disk; no server needed.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const IDEA = process.argv[2] || 'greenhouse';
const U = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', IDEA + '.html')).href;
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1380, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
let fails = 0, passes = 0;
const ok = (name, cond, seen) => { cond ? passes++ : fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (seen !== undefined ? '  [' + String(seen).replace(/\s+/g, ' ').slice(0, 120) + ']' : '')); };
const open = async h => { await page.goto(U + '#/' + h); await page.waitForTimeout(150); };
const n = sel => page.locator(sel).count();
const vstate = () => page.getAttribute('#asVerdict .verdict', 'data-state');
const setTime = async (i, t) => { await page.fill(`[data-k="asT${i}"]`, t); await page.dispatchEvent(`[data-k="asT${i}"]`, 'change'); await page.waitForTimeout(60); };
const MARK = '#rtSpec button[data-a="rtOpen"]:not(.flag)';
// which labels in a drawing sit on top of each other. A label that runs round a curve is measured letter by letter.
const OVERLAPS = sel => { const svg = document.querySelector(sel), rectsOf = t => { if (!t.querySelector('textPath')) { const b = t.getBoundingClientRect(); return [[b.left, b.top, b.right, b.bottom]]; } const m = t.getScreenCTM(), out = []; for (let i = 0; i < t.getNumberOfChars(); i++) { const e = t.getExtentOfChar(i), p = [[e.x, e.y], [e.x + e.width, e.y], [e.x, e.y + e.height], [e.x + e.width, e.y + e.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); out.push([Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]); } return out; };
  const t = [...svg.querySelectorAll('text')].map(e => [rectsOf(e), e.textContent]), out = [];
  for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) if (t[i][0].some(a => t[j][0].some(b => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]))) out.push(t[i][1] + ' / ' + t[j][1]);
  return out; };

// ---------- home: the idea's own picture, from the same data ----------
await open('home');
ok('the home picture has every device, each a link with words for a screen reader', await n('#heroBox a[href^="#/device/"]') === 12 && (await page.getAttribute('#heroBox a[href="#/device/a12"]', 'aria-label')).includes('free until 14:00'), await page.getAttribute('#heroBox a[href="#/device/a12"]', 'aria-label'));
ok('the navigation and the page carry the idea\'s name, and nothing else is renamed', (await page.innerText('.side [data-nav="home"]')).trim().toLowerCase().startsWith(IDEA === 'weather' ? 'weather' : IDEA) && (await page.locator('.side nav a').allInnerTexts()).map(t => t.replace(/\d+/g, '').trim()).slice(1).join(',') === 'Live runs,History,Devices,Fleet,Builds,Runner,Schedules,Analytics,Status board,Activity');
ok('the week ahead uses the idea\'s own sign, and marks the two days with a clash', await n('.wweek .clash svg.wg, .weekahead .clash svg.wg') === 2 && await n('.wweek svg.wg, .weekahead svg.wg') === 7, await n('.wweek svg.wg, .weekahead svg.wg') + ' signs in the week');
ok('status words are the product\'s own in every idea: Clear, Tail risk, Clash', await page.evaluate(() => [...document.querySelectorAll('section[aria-labelledby="almH"] .st')].every(e => ['Clear', 'Tail risk', 'Clash'].includes(e.textContent.trim())) && document.querySelectorAll('section[aria-labelledby="almH"] .st svg.wg').length === 5));
ok('the same lists say it in words under the picture', await n('#homeRuns li') === 4 && await n('section[aria-labelledby="almH"] li') === 5);
if (IDEA === 'greenhouse') {
  ok('Greenhouse: a bench per host and a plant per device', await n('#heroBox .bench') === 3 && await n('#heroBox .pn') === 12);
  ok('Greenhouse: a run in progress is a flower part open', await n('#heroBox .petal') > 0 && await n('#heroBox .bud') > 0, `${await n('#heroBox .petal')} petals open, ${await n('#heroBox .bud')} still shut`);
  ok('Greenhouse: a device whose app is a build behind droops and says what it needs', await n('#heroBox .leaf.dry') === 4 && (await page.textContent('#heroBox a[href="#/device/a14"] .ps')) === 'needs build 412');
  ok('Greenhouse: the hot host\'s bench says so in words', (await page.textContent('#heroBox .bs.bad')).includes('RAM 91%'));
}
if (IDEA === 'hive') {
  ok('Hive: a cell per device; the three in use are filling', await n('#heroBox .cellh') === 12 && await n('#heroBox .honey') === 3);
  ok('Hive: a free cell says until when', (await page.textContent('#heroBox a[href="#/device/a12"] .ps')) === 'until 14:00' && (await page.textContent('#heroBox a[href="#/device/a18"] .ps')) === 'all day');
  ok('Hive: each host is a frame with a top bar, and the hot host\'s bar is red; the comb is compact (470 px at most)', await n('#heroBox .fbar') === 3 && await n('#heroBox .fbar.hot') === 1 && (await page.locator('#heroBox svg.hv').boundingBox()).width <= 470.5, Math.round((await page.locator('#heroBox svg.hv').boundingBox()).width) + ' px');
  const cellsApart = () => page.evaluate(() => { const c = [...document.querySelectorAll('#heroBox .cellh')].map(e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.width]; }); let min = 1e9; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) min = Math.min(min, Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]) / c[i][2]); const box = document.querySelector('#heroBox svg').getBoundingClientRect(); return [min, c.every(q => q[0] - q[2] / 2 >= box.left - 1 && q[0] + q[2] / 2 <= box.right + 1)]; });
  await page.evaluate(() => { dev('a19').host = 'north'; dev('i15').host = 'north'; redraw(); });
  const moved = await cellsApart();
  ok('Hive: nothing is placed by hand: move two devices to another host and the frames lay themselves out again, no cell on another, none outside the picture', moved[0] > 0.97 && moved[1] && await n('#heroBox .cellh') === 12, 'nearest two cells are ' + moved[0].toFixed(2) + ' cell widths apart');
  await page.evaluate(() => { dev('a19').host = 'east'; dev('i15').host = 'east'; redraw(); });
  ok('Hive: the cell fills with the run', await page.evaluate(() => { const y = id => +document.querySelector(`#heroBox a[href="#/device/${id}"] .honey`).getAttribute('y'); return y('i03') < y('a07'); }));
}
if (IDEA === 'sonar') {
  const dist = id => page.evaluate(i => { const c = document.querySelector(`#heroBox a[href="#/device/${i}"] .grabc`); return Math.hypot(+c.getAttribute('cx') - 300, +c.getAttribute('cy') - 300); }, id);
  const dA07 = await dist('a07'), dA12 = await dist('a12'), dA14 = await dist('a14'), dA18 = await dist('a18');
  ok('Sonar: the sooner a device is needed, the nearer the centre (in use < 14:00 < 21:15 < free all day)', dA07 < dA12 && dA12 < dA14 && dA14 < dA18, [dA07, dA12, dA14, dA18].map(v => Math.round(v)).join(' < '));
  const a0 = await page.evaluate(() => S.sn.deg); await page.waitForTimeout(3300); const a1 = await page.evaluate(() => S.sn.deg);
  ok('Sonar: the sweep moves on when the next host answers, not on a timer of its own', a1 === a0 + 120, `${a0} to ${a1} degrees`);
  ok('Sonar: the offline device is hollow at its last known place', await n('#heroBox .b-off') === 1);
  const clashes = await page.evaluate(OVERLAPS, '#heroBox svg.sn');
  ok('Sonar: no two labels on the scope sit on top of each other', clashes.length === 0, clashes.join('; '));
  ok('Sonar: the dimmest blip is still at 70%, so it keeps 3:1 on both themes', await page.evaluate(() => [...document.querySelectorAll('#heroBox .b-on')].every(e => +(e.style.opacity || 1) >= 0.7)));
  ok('Sonar: the scope is the size of Observatory\'s picture (440 px at most)', (await page.locator('#heroBox svg.sn').boundingBox()).width <= 440.5, Math.round((await page.locator('#heroBox svg.sn').boundingBox()).width) + ' px');
  ok('Sonar: each host\'s name runs round the bezel, and the hot one carries its figure', await n('#heroBox .hl textPath') === 3 && (await page.textContent('#heroBox .hl.bad')) === 'host-west · RAM 91%', (await page.locator('#heroBox .hl').allTextContents()).join(' | '));
  const r08 = await page.evaluate(() => { sched('checkout').devs.push('i08'); redraw(); const a = document.querySelector('#heroBox a[href="#/device/i08"]'), c = a.querySelector('.grabc'), r = Math.hypot(+c.getAttribute('cx') - 300, +c.getAttribute('cy') - 300), hollow = !!a.querySelector('.b-off'); sched('checkout').devs.pop(); redraw(); return [Math.round(r), hollow]; });
  ok('Sonar: an offline device that is booked at 14:00 sits in the "within 4 h" band, still hollow (place is by need, not by state)', r08[0] > 92 && r08[0] < 152 && r08[1] === true, r08.join(', '));
  const busyApart = () => page.evaluate(() => { const c = [...document.querySelectorAll('#heroBox .b-halo')].map(e => [+e.getAttribute('cx'), +e.getAttribute('cy'), +e.getAttribute('r')]); let apart = true; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]) < c[i][2] + c[j][2]) apart = false; return [apart, c.length]; });
  await page.evaluate(() => { const d = dev('a12'); d.state = 'inuse'; d.run = 'r2042'; redraw(); });
  const two = await busyApart(), twoLab = await page.evaluate(OVERLAPS, '#heroBox svg.sn');
  ok('Sonar: two devices in use on one host both fit at the centre, apart, with their codes readable', two[0] && two[1] === 4 && twoLab.length === 0, `${two[1]} in use; ${twoLab.join('; ')}`);
  await page.evaluate(() => { ['a14', 'a18'].forEach(id => { const d = dev(id); d.state = 'inuse'; d.run = 'r2042'; }); redraw(); });
  const four = await busyApart(), fourLab = await page.evaluate(OVERLAPS, '#heroBox svg.sn');
  const lab12 = await page.textContent('#heroBox a[href="#/device/a12"] .bl'), say12 = await page.getAttribute('#heroBox a[href="#/device/a12"]', 'aria-label'), n14 = await n('#heroBox a[href="#/device/a14"]');
  /* the app joins a number to its noun with a no-break space, so the sentence is compared with its spaces made plain */
  ok('Sonar: past what the centre holds, the last blip drawn carries the count of the rest, in its code and in its sentence', four[0] === true && four[1] === 4 && lab12 === 'A12 +2' && say12.replace(/\s+/g, ' ').includes('2 more devices of this host in use') && n14 === 0 && fourLab.length === 0, `${four[1]} drawn; ${JSON.stringify(lab12)}; ${say12.split('; ').pop()}; A14 drawn ${n14} times; overlaps: ${fourLab.join('; ') || 'none'}`);
  await page.evaluate(() => { ['a12', 'a14', 'a18'].forEach(id => { const d = dev(id); d.state = 'available'; delete d.run; }); redraw(); });
}
if (IDEA === 'weather') {
  ok('Weather: each host has its own weather from its load; the hot one has a storm', await n('#heroBox .wcell') === 3 && await n('#heroBox .wcell.clash') === 1 && (await page.innerText('#heroBox .wcell.clash')).includes('Storm'));
  ok('Weather: the day is shown hour by hour, with now marked', await n('#heroBox .whours li') === 24 && await n('#heroBox .whours li.now') === 1);
  ok('Weather: the ten hours already past are hollow, not faded (their numbers keep full contrast)', await n('#heroBox .whours li.past') === 10 && await page.evaluate(() => [...document.querySelectorAll('#heroBox .whours li.past')].every(e => getComputedStyle(e).opacity === '1' && getComputedStyle(e.querySelector('.wbar i')).backgroundImage === 'none' && getComputedStyle(e.querySelector('.wbar i')).boxShadow !== 'none')));
  await page.click('.weekahead button >> nth=1'); await page.waitForTimeout(120);
  ok('Weather: pick Friday and the hour of the clash is marked', await n('#heroBox .whours li.clash') >= 1 && (await page.innerText('#heroBox h3')).includes('Fri 04'), await page.getAttribute('#heroBox .whours li.clash >> nth=0', 'title'));
  await page.click('.weekahead button >> nth=0');
}
if (IDEA === 'hive') { await page.selectOption('#demoState', 'large'); await page.waitForTimeout(80); ok('Hive, a large lab: the same picture with 100 cells on 5 frames, and it says they are invented', await n('#heroBox .cells') === 100 && await n('#heroBox .bh') === 5 && (await page.innerText('#heroBox p')).includes('invented') && /\d+ free, \d+ in use, \d+ offline, \d+ in maintenance/.test(await page.getAttribute('#heroBox svg', 'aria-label'))); await page.selectOption('#demoState', 'default'); await page.waitForTimeout(80);
  ok('Hive: a cell in maintenance is striped', await n('#heroBox .stripe') === 1); }
ok('a day with a clash says when, on its tile', /Clash\s*14:00/.test(await page.locator('.wweek li.clash, .weekahead button.clash').first().innerText()), await page.locator('.wweek li.clash, .weekahead button.clash').first().innerText());
if (IDEA === 'greenhouse') { await page.selectOption('#demoState', 'first'); await page.waitForTimeout(80); ok('Greenhouse, first run: one empty bench with three empty pots beside the next step', await n('#heroBox .bench') === 1 && await n('#heroBox .potnone') === 3 && await n('#heroBox a') === 0 && (await page.innerText('.empty')).includes('The benches are empty')); await page.selectOption('#demoState', 'default'); }
ok('the seven week tiles are the same height', await page.evaluate(() => new Set([...document.querySelectorAll('.wweek li > *, .weekahead button')].map(e => Math.round(e.getBoundingClientRect().height))).size === 1));
// ---------- one agent stale: the same honest numbers in every idea, and the idea's own way of drawing "last known" ----------
await page.selectOption('#demoState', 'stale'); await page.waitForTimeout(100);
ok('one agent stale: the page says so, and the big number counts only devices that are reporting (5, not 7)', (await page.innerText('.callout.warn')).includes('host-east has not reported for 14 min') && (await page.innerText('.callout.warn')).includes('last known') && (await page.innerText('.lit .big')).trim().startsWith('5') && (await page.innerText('.lit')).includes('3 not reporting'), (await page.innerText('.lit .big')).replace(/\s+/g, ' '));
ok('one agent stale: the silent host is first under "Needs attention", and its run is marked last known', (await page.innerText('section[aria-labelledby="attH"] li >> nth=0')).includes('host-east has not reported') && (await page.innerText('section[aria-labelledby="attH"] .note')).startsWith('7') && (await page.innerText('#homeRuns')).includes('installing, last known'));
const GONE = { greenhouse: '#heroBox a.gone', hive: '#heroBox .cellh.c-gone', sonar: '#heroBox .b-gone', weather: '#heroBox .wdev.stale' }[IDEA];
ok('one agent stale: its three devices are drawn as last known, say so to a screen reader, and the key explains the drawing', await n(GONE) === 3 && (await page.getAttribute('#heroBox a[href="#/device/a16"]', 'aria-label')).includes('last known: available') && /last known|no answer|No reading/.test(await page.innerText('.dialp .legend')), await page.getAttribute('#heroBox a[href="#/device/a16"]', 'aria-label'));
if (IDEA === 'greenhouse') ok('Greenhouse, one agent stale: the bench is dashed and says for how long', await n('#heroBox .bench.gone') === 1 && (await page.textContent('#heroBox .bs.warn')) === 'not reporting for 14 min');
if (IDEA === 'hive') ok('Hive, one agent stale: the frame\'s bar is dashed and its cells no longer fill', await n('#heroBox .fbar.gone') === 1 && await n('#heroBox .honey') === 2 && (await page.textContent('#heroBox .bs.warn')) === 'not reporting for 14 min');
if (IDEA === 'weather') ok('Weather, one agent stale: the station has no reading, and says what it last read', await n('#heroBox .wcell.gone') === 1 && (await page.innerText('#heroBox .wcell.gone')).includes('No reading for 14 min') && (await page.innerText('#heroBox .wcell.gone')).includes('Last: CPU 24%'));
if (IDEA === 'sonar') { const seen = []; for (let t = 0; t < 3; t++) { await page.waitForTimeout(3100); seen.push(await page.evaluate(() => HOSTS[S.sn.i].id)); }
  ok('Sonar, one agent stale: the sweep passes the silent host without stopping, and the bezel says how long it has been silent', !seen.includes('east') && new Set(seen).size === 2 && (await page.textContent('#heroBox .hl.warn')).includes('no answer for 14 min'), seen.join(', ')); }
await page.selectOption('#demoState', 'first'); await page.waitForTimeout(100);
ok('first run: the idea draws its own empty picture beside the next step, with nothing in it to click', await n('#heroBox a') === 0 && await n('.hero .empty') === 1 && await n({ greenhouse: '#heroBox .potnone', hive: '#heroBox .cellh.c-none', sonar: '#heroBox svg.sn .ring', weather: '#heroBox .wcell.gone' }[IDEA]) === { greenhouse: 3, hive: 3, sonar: 3, weather: 1 }[IDEA]);
for (const o of ['stale', 'first', 'loading', 'error']) { await page.selectOption('#demoState', o); await page.waitForTimeout(80); ok(`home state "${o}" renders`, await n('#view > *') > 0); }
await page.selectOption('#demoState', 'default');

// ---------- the same home at phone width ----------
await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(260);
if (IDEA === 'weather') ok('Weather, on a phone: the day stands in two rows of twelve hours, and no hour is off the side', await page.evaluate(() => { const li = [...document.querySelectorAll('#heroBox .whours li')], top = li[0].getBoundingClientRect().top, row = li.filter(e => Math.abs(e.getBoundingClientRect().top - top) < 2).length, box = document.querySelector('#heroBox .scroll-x'); return row === 12 && box.scrollWidth <= box.clientWidth + 1; }));
if (IDEA === 'hive' || IDEA === 'greenhouse') ok('on a phone the picture is stacked: one host under the other, at full size', await n('#heroBox svg.stack') === 1 && (await page.locator('#heroBox svg').boundingBox()).width <= 400.5, Math.round((await page.locator('#heroBox svg').boundingBox()).width) + ' px');
if (IDEA === 'sonar') ok('Sonar, on a phone: the scope fills the width it gets, with every device still on it', (await page.locator('#heroBox svg.sn').boundingBox()).width > 280 && await n('#heroBox a[href^="#/device/"]') === 12);
for (const o of ['default', 'stale', 'first']) { await page.selectOption('#demoState', o); await page.waitForTimeout(140); ok(`on a phone the page does not scroll sideways (state "${o}")`, await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)); }
await page.selectOption('#demoState', 'default');
await page.setViewportSize({ width: 1380, height: 900 }); await page.waitForTimeout(260);

// ---------- the engine and the banner: same rules, the idea's own sign ----------
await open('assistant/nightly');
ok('the assistant starts clear, with the idea\'s sign on the banner', await vstate() === 'clear' && await n('#asVerdict .eclbig.wg') === 1);
await setTime(1, '13:30'); const s1 = await vstate(); await setTime(1, '21:45'); const s2 = await vstate(); await setTime(1, '15:00'); const s3 = await vstate();
ok('13:30 is a clash, 21:45 a tail risk, 15:00 (back-to-back) clear: the same as in every idea', [s1, s2, s3].join(',') === 'clash,tail,clear', [s1, s2, s3].join(','));
await setTime(1, '13:30');
ok('the banner gives the count and the words beside the sign, and the week as seven small signs', (await page.textContent('#asVerdict .count')).replace(/\s/g, '') === '4/6' && await n('#asVerdict .week span') === 7);
ok('save is disabled in a clash, with the reason beside it', await page.isDisabled('[data-a="asApply"]') && (await page.innerText('#asFoot')).includes('Resolve'));
await open('schedules');
ok('the schedule list uses the idea\'s sign', await n('#scRows svg.wg') === 4);

// ---------- a run in the idea's own shape ----------
await open('run/r2038');
ok('the run shape has one mark per scenario, and a mark opens its scenario', await n(MARK) === 40);
ok('the shape is named for the idea, and the bars are one click away', (await page.innerText('[data-a="rtShape"][data-v="stars"]')).trim() !== 'Stars' && await n('[data-a="rtShape"][data-v="bars"]') === 1, await page.innerText('[data-a="rtShape"][data-v="stars"]'));
await page.click(MARK + ' >> nth=23'); await page.waitForTimeout(150);
ok('a mark opens its scenario', await n('#scn-s23[data-open="1"]') === 1);
await open('run/r2038'); await page.click('[data-a="rtShape"][data-v="bars"]'); await page.waitForTimeout(100);
ok('bars: a failed bar carries a dot beyond its end, so it is not told from a passed one by colour alone', await page.evaluate(() => { const dot = sel => [...document.querySelectorAll(sel)].map(e => getComputedStyle(e, '::before').content); return dot('#rtSpec .spectrum button.failed').length === 2 && dot('#rtSpec .spectrum button.failed').every(c => c !== 'none' && c !== 'normal') && dot('#rtSpec .spectrum button.passed').every(c => c === 'none' || c === 'normal'); }));
await page.click('[data-a="rtShape"][data-v="stars"]'); await page.waitForTimeout(100);
if (IDEA === 'greenhouse') { await open('run/r2038'); ok('Greenhouse: a tray per feature; the two failures have withered', await n('#rtSpec .tray') === 5 && await n('#rtSpec .tray .cell.failed') === 2); }
if (IDEA === 'hive') { await open('run/r2038'); ok('Hive: a stretch of comb per feature', await n('#rtSpec .hexes') === 5 && await n('#rtSpec .hexes .hexc.failed') === 2);
  ok('Hive: the rows lock together (five, then four set in by half a cell)', await page.evaluate(() => { const rows = [...document.querySelectorAll('#rtSpec .hexes')][3].querySelectorAll('.hexrow'), x = r => r.querySelector('.hexc').getBoundingClientRect(); return rows.length === 3 && rows[0].children.length === 5 && rows[1].children.length === 4 && Math.round(x(rows[1]).left - x(rows[0]).left) === 13 && Math.round(x(rows[1]).top - x(rows[0]).top) === 21; }));
  ok('Hive: a failed cell is cracked and one that could not run is hollow with a dot, so colour is not the only sign', await n('#rtSpec button.hexc.failed .crack') === 2 && await n('#rtSpec button.hexc.broken circle') === 1 && await n('#rtSpec button.hexc.passed .crack') === 0);
  await page.focus(MARK + ' >> nth=0'); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(80);
  ok('Hive: a cell reached with the keyboard gets a ring in the focus colour', await page.evaluate(() => { const c = document.activeElement; return c.matches('.hexc') && c.matches(':focus-visible') && parseFloat(getComputedStyle(c.querySelector('polygon')).strokeWidth) === 3.5; })); }
if (IDEA === 'hive' || IDEA === 'greenhouse') { await open('run/r2041'); ok('the key under a run shape is made of pictures, not disabled buttons, and explains the cells not started yet', await n('#view .legend button') === 0 && /Not started|Not sown yet/.test(await page.innerText('#view .legend >> nth=0'))); }
if (IDEA === 'sonar') { await open('run/r2038'); ok('Sonar: soundings hang from the surface', await n('#rtSpec .spectrum.sound') === 1); }
if (IDEA === 'weather') { await open('run/r2038'); ok('Weather: a storm flag over each scenario that did not pass', await n('#rtSpec .flag') === 3, (await page.locator('#rtSpec .flag').allInnerTexts()).join(',')); }
await open('run/r2041');
ok('a live run fills its shape in as it goes', await n('#rtSpec button.running, #rtSpec .cell.running, #rtSpec .hexc.running') >= 1);

// ---------- the rest of the app is the shared one ----------
for (const v of ['devices', 'device/a07', 'fleet', 'builds', 'runner', 'live', 'history', 'schedule/nightly', 'analytics', 'board', 'activity', 'states', 'ideas']) { await open(v); ok(`${v} renders`, await n('#view > *') > 0 && (await page.innerText('#view h1')).length > 0); }
await page.click('[data-k="ciripples"]'); await open('assistant/rc');
ok('a component idea can be switched on in this idea too (ripples on the banner)', await n('#asVerdict .ripples') === 1);
console.log(errors.length ? 'PAGE ERRORS\n' + [...new Set(errors)].join('\n') : 'no page errors');
console.log(`${IDEA}: ${passes} passed, ${fails} failed`);
await browser.close();
process.exit(fails || errors.length ? 1 : 0);
