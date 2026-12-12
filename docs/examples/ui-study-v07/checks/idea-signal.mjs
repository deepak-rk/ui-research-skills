// Signal box: what this idea draws in its own way. Used by flows-v07.mjs (interaction) and forced.mjs (forced colours).
export const IDEA = { name: 'Signal box', shape: 'Journey tape', gone: '#heroBox svg.sbline .tk.gone', first: ['#heroBox svg.sbline .sbst', 6] };
const texts = (page, sel) => page.locator(sel).allTextContents();

export async function home({ page, ok, n }) {
  ok('Signal box: the depot holds the 7 free devices, each parked on its own host\'s siding', await n('#heroBox .tk.free') === 7 && (await texts(page, '#heroBox text.sbh')).length === 3, (await texts(page, '#heroBox text.sbh')).join(','));
  ok('Signal box: six stations, one per stage, then three sidings', (await texts(page, '#heroBox text.sbname')).join(',') === 'pull,cache,install,preflight,tests,collect,being checked,out of service,no signal', (await texts(page, '#heroBox text.sbname')).join(','));
  ok('Signal box: three trains stand at their stations (two at tests, one at install), each with its host\'s letter, its name and how far it is', await n('#heroBox a.sbtr') === 3 && (await texts(page, '#heroBox text.sbtt')).some(t => t.startsWith('A · ') && t.includes('12 Pro Max') && t.endsWith('12/40')), (await texts(page, '#heroBox text.sbtt')).join(' | '));
  ok('Signal box: the signal at the depot is at stop, with the queued run waiting at it', await n('#heroBox .sbsig .sl.x') === 3 && await n('#heroBox a[href="#/run/r2044"]') === 1);
  ok('Signal box: the sidings keep "being checked" and "out of service" apart, and "no signal" is empty', await n('#heroBox .tk.smoke') === 1 && await n('#heroBox .tk.off') === 1 && await n('#heroBox .tk.gone') === 0);
  ok('Signal box sign: lamps upright for clear, leaning for a tail risk, flat for a clash', await n('.wweek li.clash svg .sl.x') === 6 && await n('.wweek li.tail svg .sl.t') === 6 && await n('.wweek li.clear svg .sl.c') === 9
    /* and by the lamps' arrangement, not their class alone: flat shares one height, upright one column, leaning neither */
    && await page.evaluate(() => { const lamps = sel => [...document.querySelectorAll(sel)].map(svg => [...svg.querySelectorAll('.sl')].map(c => [+c.getAttribute('cx'), +c.getAttribute('cy')])); const same = (l, i) => new Set(l.map(p => p[i])).size === 1; return lamps('.wweek li.clash svg').every(l => same(l, 1) && !same(l, 0)) && lamps('.wweek li.clear svg').every(l => same(l, 0) && !same(l, 1)) && lamps('.wweek li.tail svg').every(l => !same(l, 0) && !same(l, 1)); }));
  await page.selectOption('#demoState', 'held'); await page.waitForTimeout(100);
  ok('Signal box, preview: a run held at its station gets a heavy outline and says for how long', await n('#heroBox .sbtrain.held') === 1 && (await texts(page, '#heroBox text.sbtt')).some(t => t.includes('held 6 min')));
  await page.selectOption('#demoState', 'default'); await page.waitForTimeout(100);
}
export async function stale({ page, ok, n }) {
  ok('Signal box, one host not reporting: its devices wait in "no signal", grey and dashed, and none of them stands as a train', await n('#heroBox .tk.gone') === 3 && await n('#heroBox a.sbtr') === 2 && (await texts(page, '#heroBox text.sbt')).includes('not reporting, 14 min'));
}
export async function phone({ page, ok, n }) {
  ok('Signal box, on a phone: the same line, its trains\' names cut in the middle so they keep their last words', await n('#heroBox a.sbtr') === 3 && (await texts(page, '#heroBox text.sbtt')).every(t => /Max|Pro|Plus|mini|inch|35|generation\)/.test(t)), (await texts(page, '#heroBox text.sbtt')).join(' | '));
}
export async function run({ page, ok, n }) {
  ok('Journey tape: the stages before and after the tests, then a line per feature starting with the minute it was reached', await n('#rtSpec .sbstages li') === 5 && await n('#rtSpec .sbfold') === 5 && (await page.locator('#rtSpec .sbat').allInnerTexts())[0] === '+0 min');
  ok('Journey tape: failed blocks carry their numbers, the one that could not run is hatched with its number, the skipped one is a dashed gap', (await page.locator('#rtSpec button.sbb.failed').allInnerTexts()).join(',') === '24,33' && (await page.locator('#rtSpec button.sbb.broken').allInnerTexts()).join(',') === '34' && await n('#rtSpec button.sbb.skipped') === 1);
  ok('Journey tape: a block is as long as its test took, and never narrower than 24 px', await page.evaluate(() => { const b = [...document.querySelectorAll('#rtSpec button.sbb.passed')].map(e => e.getBoundingClientRect().width); return Math.min(...b) >= 24 && Math.max(...b) > Math.min(...b) * 1.8; }));
}
export async function forced({ page, ok, T, css, canvas, CLEAR }) {
  await page.goto(page.url().split('#')[0] + '#/run/r2038'); await page.waitForTimeout(150);
  const f = await css('#rtSpec button.sbb.failed', 'backgroundColor'), p = await css('#rtSpec button.sbb.passed', 'backgroundColor');
  ok(T + 'Journey tape: blocks keep their fills, and a failed block differs from a passed one', !CLEAR.includes(f) && f !== canvas && !CLEAR.includes(p) && p !== f, `passed ${p}, failed ${f}`);
}
