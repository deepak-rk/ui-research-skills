// Are the checks able to fail?   node mutations.mjs [name filter]
// Each mutation breaks the code on purpose in one place, runs the one check that should catch it, and puts the file back,
// byte for byte, whatever happens. A mutation the check does not catch is reported as MISSED. Runs one check at a time (one browser).
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';
const DIR = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(DIR, '..');
/* [name, file (under v07/), text to find (must occur exactly once), what to put there, check command (args to node, run in checks/)] */
export const MUTATIONS = [
  ['Well plate: a free well drawn as busy', 'assets/world-plate.js', "d.state === 'available' ? 'free' : d.state === 'inuse' ? 'busy'", "d.state === 'available' ? 'busy' : d.state === 'inuse' ? 'busy'", ['flows-v07.mjs', 'plate']],
  ['Well plate: a silent host\'s devices drawn as they were (not last known)', 'assets/world-plate.js', "const wellState = d => isStale(d) ? 'gone' :", "const wellState = d => false ? 'gone' :", ['flows-v07.mjs', 'plate']],
  ['Well plate: labels drawn at 7 px', 'assets/world-plate.js', 'fs = fsU(10.5, k, 10.5), fsb = fsU(24, k, 22)', 'fs = fsU(7, k, 7), fsb = fsU(24, k, 22)', ['pictures.mjs', 'plate.html']],
  ['Well plate: a row\'s note drawn over its name', 'assets/world-plate.js', '<text class="${gone || part ? \'rs\' : \'hot\'}" x="${f(fs * 2.1)}" y="${f(cy + fs * 0.98)}">', '<text class="${gone || part ? \'rs\' : \'hot\'}" x="${f(fs * 2.1)}" y="${f(ly)}">', ['pictures.mjs', 'plate.html']],
  ['Well plate: every slot in one row, however many (no wrapping)', 'assets/world-plate.js', 'Math.min(C, Math.floor(room / (28 / k)))', 'C', ['labs.mjs', 'Well plate']],
  ['Well plate sign: the clash liquid stops under the mark', 'assets/world-plate.js', '<rect class="pl x" x="11.6" y="2.9" width="6.8" height="10.2" rx="3.4"/>', '<rect class="pl x" x="11.6" y="9.3" width="6.8" height="3.8" rx="3.4"/>', ['flows-v07.mjs', 'plate']],
  ['Readout: a failed spike points up', 'assets/world-plate.css', '.rk.failed .sp { top: 37px;', '.rk.failed .sp { bottom: 37px;', ['flows-v07.mjs', 'plate']],
  ['Readout: feature headers do not wrap at 200% text', 'assets/world-plate.css', '.rdo > .row { flex-wrap: wrap; }', '.rdo > .row { flex-wrap: nowrap; }', ['audit.mjs', 'plate.html']],
  ['Readout: loses its fills in forced colours', 'assets/world-plate.css', '.readouts { forced-color-adjust: none; }', '.readouts { }', ['forced.mjs', 'plate.html']],
  ['Well plate: a well link without a name', 'assets/world-plate.js', '<a href="#/device/${d.id}" aria-label="${esc(say)}"><title>${esc(say)}</title>', '<a href="#/device/${d.id}">', ['a11y.mjs', 'plate.html']],
  ['Well plate: the accent too light to read in the light theme', 'assets/tokens.css', '--second: oklch(0.22 0.01 75); --loud: oklch(0.48 0.17 262);', '--second: oklch(0.22 0.01 75); --loud: oklch(0.64 0.17 262);', ['audit.mjs', 'plate.html']],
  ['Control room: a free device flagged as needing a look', 'assets/world-control.js', "else if (d.state === 'available' && nb && nb.a - NOW <= SOON)", "else if (d.state === 'available')", ['flows-v07.mjs', 'control']],
  /* (v07 run 1 used "free = gone ? [] : ..." here: a no-op, because the tallies are also guarded by !gone. This one changes what is drawn.) */
  ['Control room: a silent host\'s bar drawn as if it reported', 'assets/world-control.js', 'const empty = !h, gone = !empty && staleId() === h.id,', 'const empty = !h, gone = false,', ['flows-v07.mjs', 'control']],
  ['Control room sign: the clash lamp is dark, like clear', 'assets/world-control.js', "const crGlyph = k => k === 'clash' ? '<rect class=\"lw x\"", "const crGlyph = k => k === 'clash' ? '<rect class=\"lw\"", ['flows-v07.mjs', 'control']],
  ['Control room: bar labels drawn at 8 px', 'assets/world-control.js', 'fs = fsU(10.5, k, 10.5), fsb = fsU(12.5, k, 12.5), f = v => v.toFixed(1), W = CRVB;', 'fs = fsU(8, k, 8), fsb = fsU(8, k, 8), f = v => v.toFixed(1), W = CRVB;', ['pictures.mjs', 'control.html']],
  ['Lamps: a failed mark loses its fill in forced colours', 'assets/world-control.css', '.crwins, .crflag { forced-color-adjust: none; }', '.crflag { forced-color-adjust: none; }', ['forced.mjs', 'control.html']],
  ['Signal box: a silent host\'s run still drawn as a train', 'assets/world-signal.js', 'ds.filter(d => d.host !== sh && d.state === \'inuse\'', 'ds.filter(d => d.state === \'inuse\'', ['flows-v07.mjs', 'signal']],
  ['Signal box sign: a tail risk drawn upright, like clear', 'assets/world-signal.js', "k === 'tail' ? [[11.4, 11.6], [15, 8], [18.6, 4.4]]", "k === 'tail' ? [[15, 3], [15, 8], [15, 13]]", ['flows-v07.mjs', 'signal']],
  /* (Runs 1 and 2 each lowered one of two 24 px floors, the CSS min-width and an inline Math.max; the other held, so neither could be caught.
     The inline floor is gone; the CSS min-width is the one rule, and this lowers it.) */
  ['Journey tape: blocks narrower than a fingertip', 'assets/world-signal.css', '.sbb { height: 24px; min-width: 24px;', '.sbb { height: 24px; min-width: 6px;', ['flows-v07.mjs', 'signal']],
  ['Signal box: tokens closer than 24 px', 'assets/world-signal.js', 'const tok = 26 / k,', 'const tok = 14 / k,', ['pictures.mjs', 'signal.html']],
  ['Every new idea: the big number counts a silent host\'s devices as free', 'assets/dial.js', "const freeCount = () => DEVICES.filter(d => d.state === 'available' && d.host !== staleId()).length;", "const freeCount = () => DEVICES.filter(d => d.state === 'available').length;", ['flows-v07.mjs', 'plate']],
  ['The Idea list loses its "New in v07" group', 'assets/core.js', "[['New in v07', IDEAS.filter(i => i[3])], ['From v06', IDEAS.filter(i => !i[3])]]", "[['From v06', IDEAS]]", ['flows-v07.mjs', 'plate']],
  ['A v06 idea changes: Observatory\'s sky chart nodes grow', 'assets/dial.js', '<circle class="d-free" cx="${x}" cy="${y}" r="7"/>', '<circle class="d-free" cx="${x}" cy="${y}" r="8"/>', ['same-as-v06.mjs', 'full-app.html']],
  ['Abacus: a silent host\'s beads drawn as they were (not last known)', 'assets/world-abacus.js', "const beadState = d => isStale(d) ? 'gone' : zoneOf(d);", 'const beadState = d => zoneOf(d);', ['flows-v07.mjs', 'abacus']],
  ['Abacus sign: the clash bead stays on the rod', 'assets/world-abacus.js', '<ellipse class="abs-b x" cx="17.4" cy="4.4" rx="4.8" ry="3.5"/>', '<ellipse class="abs-b x" cx="17.4" cy="10" rx="4.8" ry="3.5"/>', ['flows-v07.mjs', 'abacus']],
  ['Component ideas: every switch on by default', 'assets/ideas-v07.js', 'CI7.forEach(k => { S.ci[k] = on.includes(k); });', 'CI7.forEach(k => { S.ci[k] = true; });', ['components-v07.mjs']],
  ['Free-time bar and build shelves: a silent host\'s devices treated as reporting', 'assets/ideas-v07.js', 'const goneDev = d => staleId() === d.host;', 'const goneDev = d => false;', ['components-v07.mjs']],
  ['Component drawings lose their fills in forced colours', 'assets/ideas-v07.css', '.ftrack, .pbar, .rdots, .rdot, .srl, .nband { forced-color-adjust: none; }', '.nband { forced-color-adjust: none; }', ['components-v07.mjs']],
  ['Replay dots: every past run counted as meeting', 'assets/ideas-v07.js', 'met = ds.filter(v => v > pr.gap).length', 'met = ds.length', ['components-v07.mjs']],
  ['Real-shape lab: a run becomes "running" before its tests start', 'assets/core.js', "const runWord = r => REAL && r.status === 'running' && STAGES.indexOf(r.stage) < STAGES.indexOf('executing') ? 'preparing' : r.status;", "const runWord = r => r.status;", ['flows-v07.mjs', 'control']],
];
const dry = process.argv.includes('--dry'), only = process.argv.slice(2).find(a => a !== '--dry');
const list = MUTATIONS.filter(m => !only || m[0].toLowerCase().includes(only.toLowerCase()));
if (dry) { list.forEach(([name, file, find]) => { const n = fs.readFileSync(path.join(ROOT, file), 'utf8').split(find).length - 1; console.log(`${n === 1 ? 'ok ' : 'BAD'} ${n}  ${name}`); }); process.exit(0); }
let caught = 0, missed = 0, broken = 0;
for (const [name, file, find, put, cmd] of list) {
  const p = path.join(ROOT, file), orig = fs.readFileSync(p, 'utf8'), at = orig.split(find).length - 1;
  if (at !== 1) { broken++; console.log(`NOT APPLIED  ${name}: the text to break occurs ${at} times in ${file}`); continue; }
  const t0 = Date.now();
  let res;
  try { fs.writeFileSync(p, orig.replace(find, put)); res = spawnSync(process.execPath, cmd, { cwd: DIR, encoding: 'utf8', timeout: 900000 }); }
  finally { fs.writeFileSync(p, orig); }
  if (fs.readFileSync(p, 'utf8') !== orig) { console.log(`RESTORE FAILED for ${file}`); process.exit(2); }
  const out = (res.stdout || '') + (res.stderr || ''), fail = out.split('\n').filter(l => /^FAIL|FAILED|PROBLEM|OVERFLOW|small text|overlap|small target|problem\(s\)|DIFFERENT|PAGE ERRORS|^\s+FAIL/.test(l))[0] || out.trim().split('\n').pop();
  if (res.status) { caught++; console.log(`caught       ${name}  (${cmd.join(' ')}, ${Math.round((Date.now() - t0) / 1000)} s): ${String(fail).trim().slice(0, 150)}`); }
  else { missed++; console.log(`MISSED       ${name}  (${cmd.join(' ')} passed)`); }
}
console.log(`mutations: ${caught} caught, ${missed} missed, ${broken} not applied, of ${list.length}; every file restored`);
process.exit(missed || broken ? 1 : 0);
