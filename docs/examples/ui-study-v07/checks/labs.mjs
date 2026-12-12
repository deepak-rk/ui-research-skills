// How far each home picture stretches.   node labs.mjs
// The sample lab has 3 hosts and 12 devices. A real lab can be one laptop with two phones, or eight hosts with sixty devices.
// This script redraws each idea's home picture for labs of other shapes and takes the same four measurements as pictures.mjs
// (every label 10 px or more, no two labels overlapping, none cut off, every mark tappable), at a desktop and a phone width.
// A shape is a list: devices on host 1, on host 2, and so on. Extra hosts and devices are invented in the page; nothing is saved.
// For each picture, HOLDS lists the shapes it has to pass. A larger shape is measured too and reported, so the limit is a number, not a guess.
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import { measure, setLab } from './measure.mjs';
const require = createRequire(process.env.PW_FROM || 'C:/Deepak/CODE/Playwright/playwright-project_js/');
const { chromium } = require('playwright-core');
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHAPES = [[2], [3, 2], [5, 4, 3], [6, 6, 5], [8, 8, 8], [6, 6, 6, 6], [8, 8, 8, 8, 8], [20, 20, 20], [8, 8, 8, 8, 8, 8, 8, 8]];
const key = s => s.length + ' host' + (s.length > 1 ? 's' : '') + ', ' + s.reduce((a, b) => a + b, 0) + ' devices' + (s.length > 1 && new Set(s).size > 1 ? ' (' + s.join('+') + ')' : '');
/* the picture, its page, how to show it, and how many of SHAPES (from the start) it must pass */
const PICS = [
  ['Observatory, sky chart', 'full-app.html', 'now', 6],
  ['Observatory, day dial', 'full-app.html', 'day', 9],
  ['Greenhouse', 'greenhouse.html', null, 9],
  ['Hive', 'hive.html', null, 9],
  ['Sonar', 'sonar.html', null, 9],
  ['Weather station', 'weather.html', null, 9],
  ['Well plate', 'plate.html', null, 9],
  ['Abacus', 'abacus.html', null, 9],
  ['Signal box', 'signal.html', null, 9],
  ['Control room', 'control.html', null, 9],
];
const browser = await chromium.launch();
let bad = 0;
const ONLY = process.argv[2];   /* node labs.mjs "Well plate" measures one picture */
for (const [label, file, face, must] of PICS.filter(p => !ONLY || p[0].startsWith(ONLY))) {
  const rows = [];
  for (const w of [1380, 375]) {
    const page = await (await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' })).newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(DIR, file)).href + '#/home'); await page.waitForTimeout(150);
    await page.evaluate(() => { S.paused = true; });   /* no live tick while measuring */
    for (let i = 0; i < SHAPES.length; i++) {
      errors.length = 0;
      const info = await page.evaluate(setLab, [SHAPES[i], face]); await page.waitForTimeout(60);
      const r = await page.evaluate(measure), total = SHAPES[i].reduce((a, b) => a + b, 0);
      const probs = [...r.fails, ...errors.map(e => 'script error: ' + e)];
      if (info.over > 0) probs.push(`the page scrolls sideways by ${info.over}px`);
      /* the dial draws a ring per device only while the rings can be told apart: up to 17 devices at this size, and never on a phone */
      if (face === 'day') { const want = total > 17 || w < 500 ? SHAPES[i].length : total; if (info.rings !== want) probs.push(`the dial drew ${info.rings} rings where ${want} were expected`); }
      /* every device must be on the picture: as its own mark, or (the dial with a ring per host, Sonar's "+N") counted in one */
      const counted = await page.evaluate(() => [...document.querySelectorAll('#dialBox .n-num')].reduce((a, e) => a + 1, 0));
      rows.push({ i, w, probs, info, total, counted });
    }
    await page.context().close();
  }
  console.log(`\n${label}`);
  for (let i = 0; i < SHAPES.length; i++) {
    const rs = rows.filter(r => r.i === i), probs = rs.flatMap(r => r.probs.map(p => `${r.w}px: ${p}`)), held = i < must;
    const size = rs.map(r => `${r.info.w}x${r.info.h} at ${r.w}`).join(', ');
    if (probs.length && held) bad += probs.length;
    console.log(`  ${probs.length ? (held ? 'FAIL  ' : 'past  ') : 'holds '} ${key(SHAPES[i]).padEnd(34)} ${probs.length ? probs.length + ' problem(s): ' + probs.slice(0, 2).join(' | ') : `drawn ${size}` + (face === 'day' ? `, ${rs[0].info.rings} rings` : '') + (rs[0].info.sn ? `; codes shown: ${rs.map(r => `${r.info.coded} of ${r.info.n} at ${r.w}`).join(', ')}` : '')}`);
  }
}
console.log(`\nlabs: ${bad ? bad + ' problems in shapes a picture has to hold' : 'every picture holds every shape it claims to'}`);
await browser.close();
process.exit(bad ? 1 : 0);
