// Well plate: what this idea draws in its own way. Used by flows-v07.mjs (interaction) and forced.mjs (forced colours).
const BIG = '#heroBox svg.plate:not(.pk)';
export const IDEA = { name: 'Well plate', shape: 'Readout', gone: BIG + ' .w-gone', first: [BIG + ' .w-none', 12] };

export async function home({ page, ok, n }) {
  ok('Well plate: every device is a well with a link; three lettered rows, eight numbered columns', await n(BIG + ' a[href^="#/device/"]') === 12 && (await page.locator(BIG + ' text.rl').allTextContents()).join('') === 'ABC' && (await page.locator(BIG + ' text.cn').allTextContents()).join(',') === '1,2,3,4,5,6,7,8');
  ok('Well plate: free wells are rings in the accent, busy ones filled, the offline one crossed, the one being checked ringed', await n(BIG + ' .w-free') === 7 && await n(BIG + ' .w-busy') === 3 && await n(BIG + ' .w-off') === 1 && await n(BIG + ' .w-x') === 1 && await n(BIG + ' .w-smoke') === 1 && await n(BIG + ' .w-in') === 1);
  ok('Well plate: empty slots show the room left on each host (3 on host-north, 2 on host-west, 1 on host-east)', await n(BIG + ' .w-none') === 6);
  ok('Well plate: a well says its address and the device\'s full name', (await page.getAttribute(BIG + ' a[href="#/device/i06"]', 'aria-label')).startsWith('B2: iOS phone 15 Plus, available, free until 21:15'), await page.getAttribute(BIG + ' a[href="#/device/i06"]', 'aria-label'));
  ok('Well plate: the corner says how many are free', (await page.textContent(BIG + ' text.pbig')).trim() === '7');
  ok('Well plate: the hot host\'s row says which figure', (await page.textContent(BIG + ' text.hot')).includes('RAM 91%'));
  ok('Well plate: the index lists every well by address, with its full name', await n('#heroBox .pindex li') === 12 && /A1\s*Android phone 12 Pro Max/.test(await page.innerText('#heroBox .pindex li >> nth=0')), await page.innerText('#heroBox .pindex li >> nth=0'));
  ok('Well plate sign: clear keeps the liquid under the mark, a tail risk has a dashed cap over it, a clash has the liquid over it', await n('.wweek li.clash svg .pl.x') === 2 && await n('.wweek li.tail svg .pf') === 2 && await n('.wweek li.clear svg .pl.c') === 3
    /* and by where the liquid stops against the mark (y = 6.3), not by its class alone */
    && await page.evaluate(() => { const top = sel => [...document.querySelectorAll(sel)].map(r => +r.getAttribute('y')); const mark = 6.3; return top('.wweek li.clear svg .pl.c').every(y => y > mark) && top('.wweek li.tail svg .pl:not(.c):not(.x)').every(y => y > mark) && top('.wweek li.tail svg .pf').every(y => y < mark) && top('.wweek li.clash svg .pl.x').every(y => y < mark); }));
  await page.focus(BIG + ' a >> nth=0'); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(60);
  ok('Well plate: a well reached with the keyboard gets a ring in the focus colour', await page.evaluate(() => { const a = document.activeElement; return a.matches('svg.plate a') && getComputedStyle(a.querySelector('.halo')).stroke !== 'rgba(0, 0, 0, 0)' && getComputedStyle(a.querySelector('.halo')).stroke !== 'transparent'; }));
}
export async function stale({ page, ok, n }) {
  ok('Well plate, one host not reporting: its row is dashed and says for how long; its wells hold no free ring', await n(BIG + ' .band.gone') === 1 && (await page.locator(BIG + ' text.rs').allTextContents()).includes('not reporting, 14 min') && await n(BIG + ' .w-free') === 5 && (await page.textContent(BIG + ' text.pbig')).trim() === '5');
}
export async function phone({ page, ok, n }) {
  ok('Well plate, on a phone: rows carry their letters only, a line under the plate names the hosts, and the plate fills its box', await n(BIG + ' text.rn') === 0 && (await page.innerText('#heroBox .pkey')).includes('A host-north') && (await page.locator(BIG).boundingBox()).width > 250, Math.round((await page.locator(BIG).boundingBox()).width) + ' px');
}
export async function run({ page, ok, n }) {
  ok('Readout: a line per feature; two failures point down with their numbers, one test that could not run is a diamond, one skipped test is a gap', await n('#rtSpec .rdo') === 5 && (await page.locator('#rtSpec .rk.failed .rnum').allInnerTexts()).join(',') === '24,33' && (await page.locator('#rtSpec .rk.broken .rnum').allInnerTexts()).join(',') === '34' && await n('#rtSpec .rk.skipped') === 1);
  ok('Readout: a passed spike stands above the line and a failed one hangs below it, so the result is not told by colour alone', await page.evaluate(() => { const y = (sel, side) => [...document.querySelectorAll(sel)].map(b => { const s = b.querySelector('.sp').getBoundingClientRect(), r = b.getBoundingClientRect(); return side === 'up' ? s.bottom <= r.top + 36 : s.top >= r.top + 36; }); return y('#rtSpec .rk.passed', 'up').every(Boolean) && y('#rtSpec .rk.failed', 'down').every(Boolean); }));
  ok('Readout: every mark is a full-size target (24 px wide at least)', await page.evaluate(() => [...document.querySelectorAll('#rtSpec .rk')].every(b => b.getBoundingClientRect().width >= 24 && b.getBoundingClientRect().height >= 24)));
}
export async function forced({ page, ok, T, css, canvas, CLEAR }) {
  await page.goto(page.url().split('#')[0] + '#/run/r2038'); await page.waitForTimeout(150);
  const f = await css('#rtSpec .rk.failed .sp', 'backgroundColor'), p = await css('#rtSpec .rk.passed .sp', 'backgroundColor');
  ok(T + 'Readout: spikes keep their fills, and a failed spike differs from a passed one', !CLEAR.includes(f) && f !== canvas && !CLEAR.includes(p) && p !== f, `passed ${p}, failed ${f}`);
}
