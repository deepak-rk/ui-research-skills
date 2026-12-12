// Checks on the pictures themselves, at seven widths.   node pictures.mjs [full-app.html|greenhouse.html|hive.html|sonar.html|weather.html]
// A picture that is only shrunk to fit ends up with labels nobody can read and marks nobody can tap. So, for every drawing on the page:
//   1. every label is at least 10 px tall on screen (9.8 allowed for rounding);
//   2. no two labels in one drawing sit on top of each other;
//   3. no label is cut off by the edge of its drawing;
//   4. every link in a drawing is at least 24 x 24 px, or far enough from the next one that a 24 px circle on it touches no other.
// Left out of 4, with the reason: the arcs of the dial (thin by nature; the lists under the dial link to the same runs and schedules)
// and the device nodes on the dial's hand (the "On the hand now" chips under the dial are the full-size way to the same pages).
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
import { measure } from './measure.mjs';   /* the four measurements, shared with labs.mjs */
const PAGE = process.argv[2] || 'full-app.html';
const U = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', PAGE)).href;
const WIDTHS = [1920, 1440, 1280, 1024, 768, 375, 320];
/* the component ideas new in v07, each on the screen where it appears (ideas-v07.js) */
const ROUTES7 = [['home', null, 'hall'], ['devices', null, 'freebar'], ['device/a07', null, 'frameage'], ['run/r2041', null, 'pace'], ['live', null, 'pace'], ['run/r2038', null, 'reasons'], ['assistant/checkout', null, 'replay'], ['schedule/checkout', null, 'replay'], ['fleet', null, 'silence'], ['build/412-Android', null, 'shelves'], ['analytics', null, 'noise'], ['activity', null, 'episodes'], ['device/a12', null, 'crumbs'], ['fleet', null, 'ageing'], ['home', 'stale', 'ageing'], ['home', null, 'morning']];
const ROUTES = [['home'], ['home', 'stale'], ['home', null, null, 'day'], ['home', null, null, 'day', 'hosts'], ['home', 'stale', null, 'day'], ['home', null, null, 'day', 'devices', 1], ['home', 'first'], ['home', 'large'], ['run/r2038'], ['run/r2041'], ['assistant/rc'], ['ideas'], ['live', null, 'arc'], ['run/r2041', null, 'arc'], ['schedule/checkout', null, 'loom'], ['schedule/nightly', null, 'loom'], ['assistant/rc', null, 'ripples'], ['assistant/nightly', null, 'ripples']];
const browser = await chromium.launch();
let bad = 0, seen = 0, screens = 0;
for (const w of WIDTHS) {
  const page = await (await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' })).newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const out = [];
  for (const [hash, state, sw, face, rings, day] of [...ROUTES, ...ROUTES7]) {
    if (face && !PAGE.startsWith('full')) continue;   /* the two faces belong to Observatory */
    await page.goto(U + '#/home'); await page.waitForTimeout(40);
    await page.evaluate(([state, sw, face, rings, day]) => { S.demo.home = state || 'default'; Object.keys(S.ci).forEach(k => { S.ci[k] = k === sw; }); if (S.dl) { S.dl.face = face || 'now'; S.dl.rings = rings || 'devices'; S.dl.day = day || 0; } }, [state, sw, face, rings, day]);
    await page.goto(U + '#/' + hash); await page.evaluate(() => redraw()); await page.waitForTimeout(90);
    const r = await page.evaluate(measure);
    seen += r.texts + r.links; if (w === WIDTHS[0]) screens++;
    if (r.fails.length) out.push(`  ${hash}${state ? ' [' + state + ']' : ''}${sw ? ' [' + sw + ' on]' : ''}${face ? ' [dial face' + (rings ? ', ' + rings : '') + (day ? ', day ' + day : '') + ']' : ''}: ${r.fails.length} problem(s)\n      ` + r.fails.slice(0, 6).join('\n      '));
    bad += r.fails.length;
  }
  if (errors.length) { bad += errors.length; out.push('  PAGE ERRORS ' + [...new Set(errors)].join('; ')); }
  console.log(`width ${w}: ${out.length ? 'PROBLEMS\n' + out.join('\n') : 'every label readable, apart, whole; every mark tappable'}`);
  await page.context().close();
}
console.log(`${PAGE}: ${seen} labels and links measured over ${WIDTHS.length} widths and ${screens} screens; ${bad ? bad + ' problems' : 'pictures clean'}`);
await browser.close();
process.exit(bad ? 1 : 0);
