// Control room: what this idea draws in its own way. Used by flows-v07.mjs (interaction) and forced.mjs (forced colours).
export const IDEA = { name: 'Control room', shape: 'Lamps', gone: '#heroBox .crflag.gone', first: ['#heroBox svg.crbar.none', 1] };
const texts = (page, sel) => page.locator(sel).allTextContents();

export async function home({ page, ok, n }) {
  ok('Control room: a bar per host, and a flag only for what needs a person (3 in use, 1 offline, 1 needed within the hour)', await n('#heroBox .crhost') === 3 && await n('#heroBox .crflag.busy') === 3 && await n('#heroBox .crflag.off') === 1 && await n('#heroBox .crflag.soon') === 1 && await n('#heroBox .crflag') === 5);
  ok('Control room: a flag carries its sign, its word and the device\'s full name', /Offline\s*·\s*iOS phone 13 mini/.test(await page.innerText('#heroBox .crflag.off')) && await n('#heroBox .crflag.off .st svg') === 1 && /Needed at 10:30\s*·\s*Android emulator, API level 35/.test(await page.innerText('#heroBox .crflag.soon')), await page.innerText('#heroBox .crflag.soon'));
  ok('Control room: the board says how many things need a look', (await page.innerText('#heroBox .crsum')).includes('5 need a look'), await page.innerText('#heroBox .crsum'));
  ok('Control room: each bar says how many of its devices are free, and the hot host its worst figure', (await texts(page, '#heroBox text.crcount')).join(',') === '3 of 5 free,2 of 4 free,2 of 3 free' && (await texts(page, '#heroBox text.crhot')).join(',') === 'RAM 91%', (await texts(page, '#heroBox text.crcount')).join(','));
  ok('Control room: a tally mark per free device (7) and a ring per device being checked (1)', await n('#heroBox .crtally') === 7 && await n('#heroBox .crring') === 1, await n('#heroBox .crtally'));
  ok('Control room: the last hour draws only silences: host-west\'s two gaps are blocks labelled with their length', await n('#heroBox .crgap') === 2 && (await texts(page, '#heroBox text.crgl')).join(',') === '1 min,2 min', (await texts(page, '#heroBox text.crgl')).join(','));
  ok('Control room: the quiet devices are named under the board (free and being checked, not flagged)', await n('#heroBox .crq') === 7);
  ok('Control room sign: a dark lamp for clear, a striped one for a tail risk, a lit one for a clash', await n('.wweek li.clash svg .lw.x') === 2 && await n('.wweek li.tail svg .ls') === 2 && await n('.wweek li.clear svg .lw:not(.x):not(.t)') === 3);
}
export async function stale({ page, ok, n }) {
  ok('Control room, one host not reporting: its bar is dashed, says for how long, and its silence is drawn open at "now"', await n('#heroBox .crb.gone') === 1 && (await texts(page, '#heroBox text.crcount.gone')).join() === 'not reporting, 14 min' && await n('#heroBox .crgap.open') === 1 && (await texts(page, '#heroBox text.crgl.open')).join() === '14 min');
  ok('Control room, one host not reporting: its devices are flagged unreachable with their last known state, and none is a tally', (await page.innerText('#heroBox .crflag.gone >> nth=0')).includes('last known') && await n('#heroBox .crtally') === 5);
}
export async function phone({ page, ok, n }) {
  ok('Control room, on a phone: every bar keeps its name, count and tallies, and fits its box', await n('#heroBox svg.crbar') === 3 && await n('#heroBox .crtally') === 7 && await page.evaluate(() => [...document.querySelectorAll('#heroBox svg.crbar')].every(s => s.getBoundingClientRect().width <= document.querySelector('#heroBox').getBoundingClientRect().width + 1)));
}
export async function run({ page, ok, n }) {
  ok('Lamps: a window per feature; the two with a failure are lit and say so', await n('#rtSpec .crwin') === 5 && await n('#rtSpec .crwin.lit') === 2 && (await page.innerText('#rtSpec .crwin.lit >> nth=0')).includes('2 of 10 did not pass') && (await page.innerText('#rtSpec .crwin >> nth=0')).includes('6 passed'));
  ok('Lamps: failed marks are lit with their numbers, the one that could not run is striped with its number', (await page.locator('#rtSpec button.crk.failed').allInnerTexts()).join(',') === '24,33' && (await page.locator('#rtSpec button.crk.broken').allInnerTexts()).join(',') === '34' && await n('#rtSpec button.crk.skipped') === 1);
  ok('Lamps: every mark is a full-size target (24 x 24 px)', await page.evaluate(() => [...document.querySelectorAll('#rtSpec .crk')].every(b => b.getBoundingClientRect().width >= 24 && b.getBoundingClientRect().height >= 24)));
}
export async function forced({ page, ok, T, css, canvas, CLEAR }) {
  await page.goto(page.url().split('#')[0] + '#/run/r2038'); await page.waitForTimeout(150);
  const f = await css('#rtSpec button.crk.failed', 'backgroundColor');
  ok(T + 'Lamps: a failed mark keeps its fill, and a lit window keeps a frame unlike a dark one', !CLEAR.includes(f) && f !== canvas && (await css('#rtSpec .crwin.lit', 'borderTopStyle')) === 'double' && (await css('#rtSpec .crwin:not(.lit)', 'borderTopStyle')) === 'solid', f);
}
