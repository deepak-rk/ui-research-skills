// Every check on every idea, and one table at the end.   node all.mjs   (about an hour; two checks run at a time)
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
const DIR = path.dirname(fileURLToPath(import.meta.url));
/* the ideas new in v07 first, then the five from v06 */
const IDEAS = [['Well plate', 'plate.html', 1], ['Abacus', 'abacus.html', 1], ['Signal box', 'signal.html', 1], ['Control room', 'control.html', 1], ['Observatory', 'full-app.html'], ['Greenhouse', 'greenhouse.html'], ['Hive', 'hive.html'], ['Sonar', 'sonar.html'], ['Weather', 'weather.html']];
/* [row label, script, how to name the idea for it, how to shorten its last line] */
const CHECKS = [
  ['Interaction checks', i => i[2] ? ['flows-v07.mjs', i[1].replace('.html', '')] : i[1] === 'full-app.html' ? ['flows.mjs'] : ['flows-ideas.mjs', i[1].replace('.html', '')], l => { const m = /(\d+) passed, (\d+) failed/.exec(l); return m ? (m[2] === '0' ? `${m[1]} of ${m[1]}` : `${m[2]} FAILED of ${+m[1] + +m[2]}`) : '?'; }],
  ['Contrast, overflow at 7 widths, 200% text, control sizes', i => ['audit.mjs', i[1]], l => { const m = /(\d+) contrast pairs checked; (.*)$/.exec(l); return m ? (m[2] === 'audit clean' ? `clean, ${m[1]} pairs` : m[2].toUpperCase()) : '?'; }],
  ['Pictures at 7 widths', i => ['pictures.mjs', i[1]], l => { const m = /(\d+) labels and links measured over 7 widths and (\d+) screens; (.*)$/.exec(l); return m ? (m[3] === 'pictures clean' ? `clean, ${m[2]} screens` : m[3].toUpperCase()) : '?'; }],
  ['Forced colours, two palettes', i => ['forced.mjs', i[1]], l => { const m = /(\d+) passed, (\d+) failed/.exec(l); return m ? (m[2] === '0' ? `${m[1]} of ${m[1]}` : `${m[2]} FAILED`) : '?'; }],
  ['Accessibility tree', i => ['a11y.mjs', i[1]], l => { const m = /(\d+) screens and states, \d+ lines of accessibility tree read; (.*)$/.exec(l); return m ? (/problems$/.test(m[2]) ? m[2].toUpperCase() : `in order, ${m[1]} screens`) : '?'; }],
  /* an idea kept from v06 must still be v06: every screen and state, HTML and pixels (a new idea has nothing to compare) */
  ['Same as v06, every screen, HTML and pixels', i => i[2] ? null : ['same-as-v06.mjs', i[1]], l => { const m = /(\d+) screens and states compared .*; (.*)$/.exec(l); return m ? (m[2] === 'same as v06' ? `same, ${m[1]} screens` : m[2].toUpperCase() + ' DIFFERENT') : '?'; }],
];
const jobs = [];
CHECKS.forEach((c, ci) => IDEAS.forEach((idea, ii) => { const args = c[1](idea); if (args) jobs.push({ ci, ii, args }); }));
jobs.push({ labs: true, args: ['labs.mjs'] }, { comp: true, args: ['components-v07.mjs'] });
const cell = CHECKS.map((c, ci) => IDEAS.map(idea => c[1](idea) ? '' : 'new in v07')); let labs = '', comp = '', failed = 0, next = 0;
const run = job => new Promise(res => { let out = ''; const p = spawn(process.execPath, job.args, { cwd: DIR }); p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
  p.on('close', code => { const last = out.trim().split('\n').filter(l => !/^no page errors$/.test(l.trim())).pop() || ''; if (code) failed++;
    if (job.labs) labs = last.replace(/^labs: /, ''); else if (job.comp) comp = last.replace(/^components: /, '') + (code ? ' (exit ' + code + ')' : ''); else { const v = CHECKS[job.ci][2](last); cell[job.ci][job.ii] = v + (code && !/FAILED|PROBLEM|OVERFLOW/i.test(v) ? ' (exit ' + code + ')' : ''); if (!code && /FAILED|PROBLEM|\?/.test(v)) failed++; }
    res(); }); });
const worker = async () => { while (next < jobs.length) await run(jobs[next++]); };
await Promise.all([worker(), worker()]);   /* two browsers at once, no more: four ran this computer out of memory */
const w0 = Math.max(...CHECKS.map(c => c[0].length)), ws = IDEAS.map((idea, ii) => Math.max(idea[0].length, ...cell.map(r => r[ii].length)));
console.log(['Check'.padEnd(w0), ...IDEAS.map((idea, ii) => idea[0].padEnd(ws[ii]))].join(' | '));
CHECKS.forEach((c, ci) => console.log([c[0].padEnd(w0), ...cell[ci].map((v, ii) => v.padEnd(ws[ii]))].join(' | ')));
console.log('Lab shapes (1 host with 2 devices, up to 8 hosts with 64): ' + labs);
console.log('Component ideas (13 new, each switched on in place, on both sample labs): ' + comp);
console.log(failed ? `${failed} check(s) did not pass` : 'all checks pass');
process.exit(failed ? 1 : 0);
