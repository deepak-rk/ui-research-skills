// Abacus: what this idea draws in its own way. Used by flows-v07.mjs (interaction) and forced.mjs (forced colours).
const BIG = '#heroBox svg.abacus';
export const IDEA = { name: 'Abacus', shape: 'Bead rods', gone: BIG + ' .abb.gone', first: [BIG + ' .abrod', 3] };
/* where each kind of bead sits on its rod, per host: the x of every bead by zone, and the rod's height */
const ZONES = BIG => [...document.querySelectorAll(BIG + ' g.abh')].map(g => { const rod = g.querySelector('.abrod').getBoundingClientRect(), xs = cls => [...g.querySelectorAll('.abb.' + cls + ':not(.abin)')].map(e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); return { rodY: rod.top + rod.height / 2, left: rod.left, free: xs('free'), smoke: xs('smoke'), busy: xs('busy'), off: xs('off') }; });

export async function home({ page, ok, n }) {
  ok('Abacus: a rod per host and a bead per device, each bead a link', await n(BIG + ' .abrod') === 3 && await n(BIG + ' a[href^="#/device/"]') === 12);
  ok('Abacus: free beads are rings in the accent, busy ones filled, the offline one crossed, the one being checked ringed', await n(BIG + ' .abb.free') === 7 && await n(BIG + ' .abb.busy') === 3 && await n(BIG + ' .abb.off') === 1 && await n(BIG + ' .abx') === 1 && await n(BIG + ' .abb.smoke') === 1 && await n(BIG + ' .abin') === 1);
  const z = await page.evaluate(ZONES, BIG);
  ok('Abacus: position is the state: free beads rest left, the one being checked stands between them and the busy ones, busy beads are pushed right, the offline bead hangs below its rod', z.length === 3 && z.every(r => { const fMax = Math.max(-1e9, ...r.free.map(b => b.x)), bMin = Math.min(1e9, ...r.busy.map(b => b.x)); return fMax < bMin && r.smoke.every(b => b.x > fMax && b.x < bMin) && [...r.free, ...r.smoke, ...r.busy].every(b => Math.abs(b.y - r.rodY) < 2) && r.off.every(b => b.y > r.rodY + 10); }), JSON.stringify(z.map(r => [r.free.length, r.smoke.length, r.busy.length, r.off.length])));
  ok('Abacus: every rod\'s free run starts at the same left edge, so runs compare by length', new Set(z.map(r => Math.round(Math.min(...r.free.map(b => b.x))))).size === 1, z.map(r => Math.round(Math.min(...r.free.map(b => b.x)))).join(','));
  ok('Abacus: the frame says how many are free, and the hot host says which figure', (await page.textContent(BIG + ' text.abnum')).trim() === '7' && (await page.textContent(BIG + ' tspan.abhot')).includes('RAM 91%'));
  ok('Abacus: a bead says the device\'s full name and state', (await page.getAttribute(BIG + ' a[href="#/device/i06"]', 'aria-label')).startsWith('iOS phone 15 Plus, available, free until 21:15'), await page.getAttribute(BIG + ' a[href="#/device/i06"]', 'aria-label'));
  ok('Abacus: the rods in words name every device under its state, by host', await n('#heroBox .abwords .abchip') === 12 && (await page.innerText('#heroBox .abwords > li >> nth=0')).includes('Being checked') && (await page.innerText('#heroBox .abwords > li >> nth=1')).includes('Offline'));
  ok('Abacus sign: clear keeps a gap between the beads, a tail risk has them touch, a clash knocks the second bead off the rod', await n('.wweek li.clash svg .abs-b.x') === 2 && await n('.wweek li.tail svg .abs-b.t') === 2 && await n('.wweek li.clear svg .abs-b:not(.t):not(.x)') === 3 && await page.evaluate(() => { const c = document.querySelector('.wweek li.clash svg .abs-b.x'), a = c.parentNode.querySelector('.abs-a'); return +c.getAttribute('cy') < +a.getAttribute('cy') - 3; }));
  await page.focus(BIG + ' a >> nth=0'); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(60);
  ok('Abacus: a bead reached with the keyboard gets a ring in the focus colour', await page.evaluate(() => { const a = document.activeElement, s = a.matches('svg.abacus a') && getComputedStyle(a.querySelector('.abhalo')).stroke; return !!s && s !== 'rgba(0, 0, 0, 0)' && s !== 'transparent' && s !== 'none'; }));
}
export async function stale({ page, ok, n }) {
  ok('Abacus, one host not reporting: its rod is dashed and says for how long; its beads stay where they were but hold no free bead', await n(BIG + ' .abrod.gone') === 1 && (await page.textContent(BIG + ' tspan.abnote')).includes('not reporting, 14 min') && await n(BIG + ' .abb.free') === 5 && (await page.textContent(BIG + ' text.abnum')).trim() === '5');
  ok('Abacus, one host not reporting: the words list its devices as last known', (await page.innerText('#heroBox .abwords > li >> nth=2')).includes('Last known') && await n('#heroBox .abwords .abchip.gone') === 3);
}
export async function phone({ page, ok, n }) {
  const pitch = await page.evaluate(B => Math.min(...[...document.querySelectorAll(B + ' g.abh')].map(g => { const xs = [...g.querySelectorAll('a .abb:not(.abin)')].filter(e => !e.classList.contains('off')).map(e => { const b = e.getBoundingClientRect(); return b.left + b.width / 2; }).sort((a, b) => a - b); return Math.min(1e9, ...xs.slice(1).map((x, i) => x - xs[i])); })), BIG);
  ok('Abacus, on a phone: every rod is still there, the frame fills its box, and beads sit at least 24 px apart', await n(BIG + ' .abrod') === 3 && (await page.locator(BIG).boundingBox()).width > 250 && pitch >= 24, `${Math.round((await page.locator(BIG).boundingBox()).width)} px, closest beads ${Math.round(pitch)} px apart`);
}
export async function run({ page, ok, n }) {
  ok('Bead rods: a rod per feature; the two failures and the test that could not run are pushed right with their numbers; the skipped test hangs below', await n('#rtSpec .abf') === 5 && (await page.locator('#rtSpec .abt.failed .abtn').allInnerTexts()).join(',') === '24,33' && (await page.locator('#rtSpec .abt.broken .abtn').allInnerTexts()).join(',') === '34' && await n('#rtSpec .abhang .abt.skipped') === 1);
  ok('Bead rods: passed tests slide left in fives, and the failures sit to the right of every passed test on their rod', await page.evaluate(() => [...document.querySelectorAll('#rtSpec .abf')].every(f => { const x = sel => [...f.querySelectorAll('.abline ' + sel)].map(b => b.getBoundingClientRect().left), p = x('.abt.passed'), bad = x('.abt.failed, .abt.broken'); return bad.every(b => p.every(q => b > q)); }) && [...document.querySelectorAll('#rtSpec .abline .abt.passed.g5')].length === 4));
  ok('Bead rods: every mark is a full-size target (24 px at least)', await page.evaluate(() => [...document.querySelectorAll('#rtSpec .abt')].every(b => b.getBoundingClientRect().width >= 24 && b.getBoundingClientRect().height >= 24)));
}
export async function forced({ page, ok, T, css, canvas, CLEAR }) {
  await page.goto(page.url().split('#')[0] + '#/run/r2038'); await page.waitForTimeout(150);
  const f = await css('#rtSpec .abt.failed .abtb', 'backgroundColor'), p = await css('#rtSpec .abt.passed .abtb', 'backgroundColor');
  ok(T + 'Bead rods: beads keep their fills, and a failed bead differs from a passed one', !CLEAR.includes(f) && f !== canvas && !CLEAR.includes(p) && p !== f, `passed ${p}, failed ${f}`);
}
