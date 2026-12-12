/* world-control.js: Control room. A quiet board. Each host is a plain grey bar with its name, how many of its devices are free,
   a tally mark per free device and the last hour as a thin line on which only silences are drawn. Only what needs a person is drawn
   as a flag hanging under its host: a device offline, a device on a host that has gone quiet, a run in progress, a free device that is
   needed within the hour. Its sign is a lamp (dark, striped, lit); its run shape is a lamp panel, a window per feature. */
'use strict';
NAV[0][1][0][1] = 'Control room';
SHAPE_NAME = 'Lamps'; NIGHTS_TITLE = 'The last five runs, side by side';
const SOON = 60;   /* a free device whose next booking starts within this many minutes needs a look */
const CRVB = 480;  /* the board is drawn 480 units wide, and never wider than 480 px: its flags carry full names */

/* what needs a person on one host, worst first: { kind, d, word, detail } */
function crFlags(h) {
  const gone = staleId() === h.id, out = [];
  DEVICES.filter(d => d.host === h.id).forEach(d => {
    if (gone) { out.push({ kind: 'gone', d, word: 'Unreachable', detail: 'last known: ' + ST[d.state][2].toLowerCase() }); return; }
    const run = runOf(d), nb = nextBooking(d), every = nb && sched(nb.id) && sched(nb.id).every;
    if (d.state === 'offline') out.push({ kind: 'off', d, word: 'Offline', detail: 'for ' + ago(d.seen).replace(' ago', '') });
    else if (d.state === 'inuse' && run) out.push({ kind: 'busy', d, word: 'In use', detail: `${run.name}, ${run.stage === 'executing' ? `tests ${run.done}/${run.total}` : stageName(run.stage)}` });
    else if (d.state === 'available' && nb && nb.a - NOW <= SOON) out.push({ kind: 'soon', d, word: 'Needed at ' + hm(nb.a), detail: nb.name + (every ? `, then every ${everyWord(every)}` : '') });
  });
  const rank = { gone: 0, off: 1, soon: 2, busy: 3 };
  return out.sort((a, b) => rank[a.kind] - rank[b.kind]);
}
const CRSIGN = { gone: ['', 'unknown'], off: ['bad', 'off'], soon: ['live', 'clock'], busy: ['live', 'half'] };
/* the silences of the last hour, from the minutes in which a heartbeat was missed: [{ from, to }] in minutes ago, plus one still going */
function crSilences(h) {
  const m = (h.missed || []).slice().sort((a, b) => a - b), out = [];
  m.forEach(x => { const last = out[out.length - 1]; if (last && x === last.to + 1) last.to = x; else out.push({ from: x, to: x }); });
  const list = out.map(s => ({ a: s.to + 1, b: s.from, len: s.to - s.from + 1, open: false }));
  if (staleId() === h.id) list.push({ a: STALE_MIN, b: 0, len: STALE_MIN, open: true });
  return list;   /* a: minutes ago it began, b: minutes ago it ended (0 = still going) */
}
const crSilenceSay = h => { const s = crSilences(h); if (!s.length) return 'No gap in its heartbeats in the last hour.'; const open = s.find(x => x.open), longest = s.reduce((a, b) => b.len > a.len ? b : a); return `${plural(s.length, 'gap')} in its heartbeats in the last hour, the longer ${longest.len} min${open ? `, and none for the last ${open.len} min` : `, ended ${longest.b} min ago`}.`; };

/* One host's bar, drawn for the width it gets. Text stays at 10.5 px or more on screen; tallies are dropped (the count still says it) if they would touch the words. */
function crBar(h) {
  const k = picK(CRVB, CRVB), fs = fsU(10.5, k, 10.5), fsb = fsU(12.5, k, 12.5), f = v => v.toFixed(1), W = CRVB;
  const empty = !h, gone = !empty && staleId() === h.id, ds = empty ? [] : DEVICES.filter(d => d.host === h.id);
  const free = gone ? [] : ds.filter(d => d.state === 'available'), smoke = gone ? [] : ds.filter(d => d.state === 'smoke'), hot = !empty && !gone && hostHot(h);
  const bh = fsb * 2.5, cy = bh / 2, base = bh + fs * 2.1, H = base + fs * 2.3;
  const name = empty ? 'No host has reported yet' : h.name, count = empty ? '' : gone ? `not reporting, ${STALE_MIN} min` : `${free.length} of ${ds.length} free`;
  const cw = count.length * fsb * 0.62, hw = hot ? (hostPeak(h)[1].length + 5) * fsb * 0.62 : 0, nameR = fs * 0.9 + name.length * fsb * 0.62;
  let g = `<rect class="crb${empty ? ' none' : gone ? ' gone' : ''}" x="0.75" y="0.75" width="${W - 1.5}" height="${f(bh)}" rx="${f(fs * 0.35)}"/>`;
  g += `<text class="crname" x="${f(fs * 0.9)}" y="${f(cy + fsb * 0.36)}">${esc(name)}</text>`;
  if (count) g += `<text class="crcount${gone ? ' gone' : ''}" x="${f(W - fs * 0.9)}" y="${f(cy + fsb * 0.36)}" text-anchor="end">${count}</text>`;
  if (hot) g += `<text class="crhot" x="${f(W - fs * 0.9 - cw - fs * 0.8)}" y="${f(cy + fsb * 0.36)}" text-anchor="end">${hostPeak(h)[1]} ${hostPeak(h)[0]}%</text>`;
  /* tallies: a stroke per free device, the fifth across the four; a ring per device being checked */
  const step = fs * 0.62, need = (free.length + Math.floor(free.length / 5)) * step + (smoke.length ? smoke.length * fs * 1.4 + fs * 0.6 : 0), x0 = nameR + fs * 1.4, room = W - fs * 0.9 - cw - hw - fs * 1.6 - x0;
  if (!empty && !gone && need <= room) {
    let x = x0; const t = cy - fsb * 0.55, b = cy + fsb * 0.55;
    free.forEach((d, i) => { if (i % 5 === 4) { g += `<path class="crtally" d="M${f(x - 4.6 * step)} ${f(b - 1)}L${f(x - 0.2 * step)} ${f(t + 1)}"/>`; x += step * 1.4; } else { g += `<path class="crtally" d="M${f(x)} ${f(t)}V${f(b)}"/>`; x += step; } });
    if (smoke.length) { x += fs * 0.6; smoke.forEach(() => { g += `<circle class="crring" cx="${f(x + fs * 0.5)}" cy="${f(cy)}" r="${f(fs * 0.42)}"/>`; x += fs * 1.4; }); }
  }
  /* the last hour: arriving beats draw nothing; a silence is a block as long as it lasted, labelled with its length */
  const xl = fs * 0.9, xr = W - fs * 0.9, xm = m => xr - m / 60 * (xr - xl);
  g += `<path class="crrule" d="M${f(xl)} ${f(base)}H${f(xr)}"/>`;
  for (let m = 0; m <= 60; m += 10) g += `<path class="crtick" d="M${f(xm(m))} ${f(base - 3)}V${f(base + 3)}"/>`;
  g += `<text class="crax" x="${f(xl)}" y="${f(base + fs * 1.55)}">1 h ago</text><text class="crax" x="${f(xr)}" y="${f(base + fs * 1.55)}" text-anchor="end">now</text>`;
  let lastR = -1e9;
  (empty ? [] : crSilences(h)).sort((p, q) => xm(p.a) - xm(q.a)).forEach(s => {
    const x1 = xm(s.a), x2 = xm(s.b), lab = s.len + ' min', lw = lab.length * fs * 0.6, lx = Math.max(xl + lw / 2, Math.min(xr - lw / 2, (x1 + x2) / 2));
    g += s.open ? `<path class="crgap open" d="M${f(xr)} ${f(base - 3.5)}H${f(x1)}V${f(base + 3.5)}H${f(xr)}"/>` : `<rect class="crgap" x="${f(x1)}" y="${f(base - 3.5)}" width="${f(Math.max(2.5, x2 - x1))}" height="7"/>`;
    if (lx - lw / 2 > lastR + fs * 0.4) { g += `<text class="crgl${s.open ? ' open' : ''}" x="${f(lx)}" y="${f(base - fs * 0.75)}" text-anchor="middle">${lab}</text>`; lastR = lx + lw / 2; }
  });
  const say = empty ? 'An empty board: no host has reported yet' : gone ? `${h.name}: not reporting for ${STALE_MIN} min. Its ${plural(ds.length, 'device')} are shown below as last known. ${crSilenceSay(h)}` : `${h.name}: ${free.length} of ${ds.length} devices free${smoke.length ? `, ${smoke.length} being checked` : ''}${hot ? `, ${hostPeak(h)[1]} at ${hostPeak(h)[0]}%` : ''}. ${crSilenceSay(h)}`;
  return `<svg class="crbar${empty ? ' none' : gone ? ' gone' : ''}" style="--fs:${f(fs)}px;--fsb:${f(fsb)}px;width:${Math.round(W * k)}px" viewBox="0 0 ${W} ${f(H)}" role="img" aria-label="${esc(say)}">${g}</svg>`;
}
/* a host's flags; past four, the rest fold into one line */
function crFlagList(h) {
  const fl = crFlags(h), show = fl.length > 4 ? fl.slice(0, 3) : fl, rest = fl.slice(show.length);
  if (!fl.length) return '';
  return `<ul class="crflags">${show.map(x => `<li><a class="crflag ${x.kind}" href="#/device/${x.d.id}"><span class="st ${CRSIGN[x.kind][0]}">${I(CRSIGN[x.kind][1])}</span><span class="col"><span><span class="strong">${x.word}</span> · ${esc(x.d.name)}</span><span class="xs muted">${esc(x.detail)}</span></span></a></li>`).join('')}${rest.length ? `<li><a class="crflag more" href="#/devices"><span class="st">${I('more')}</span><span>and ${rest.length} more: ${[...new Set(rest.map(x => x.word.toLowerCase().replace(/ at .*/, ' soon')))].join(', ')}</span></a></li>` : ''}</ul>`;
}
const crCount = () => HOSTS.reduce((n, h) => n + crFlags(h).length, 0);
const crLamp = lit => `<svg class="ecl wg crmaster" viewBox="0 0 30 16" aria-hidden="true">${crGlyph(lit ? 'clash' : 'clear')}</svg>`;
function board() {
  const n = crCount(), quiet = HOSTS.filter(h => staleId() !== h.id).map(h => [h, DEVICES.filter(d => d.host === h.id && !crFlags(h).some(x => x.d === d))]).filter(x => x[1].length);
  return `<div class="crboard"><p class="crsum">${crLamp(n > 0)}${n ? `<span><span class="strong">${n} need a look</span>, worst first under each host</span>` : '<span class="strong">All quiet: nothing needs a person</span>'}</p>
${HOSTS.map(h => `<div class="crhost">${crBar(h)}${crFlagList(h)}</div>`).join('')}</div>
<div class="col tight"><h3>Quiet now</h3><p class="xs muted">Free and being checked: counted as tallies on the bars, named here.</p><ul class="crquiet">${quiet.map(([h, ds]) => `<li class="row wrap tight"><span class="xs muted crqh">${h.name}</span>${ds.map(d => `<a class="crq" href="#/device/${d.id}"><span class="st ${ST[d.state][0]}">${I(ST[d.state][1])}</span><span>${esc(d.name)} <span class="muted">· ${esc(devShort(d))}</span></span></a>`).join('')}</li>`).join('')}</ul></div>`;
}
const boardFirst = () => `<div class="crboard"><p class="crsum">${crLamp(false)}<span class="strong">Nothing on the board yet</span></p><div class="crhost">${crBar(null)}</div></div>`;
const boardLegend = () => `<div class="legend" aria-hidden="true">${[['busy', 'In use'], ['off', 'Offline'], ['soon', 'Needed within the hour'], ...(staleId() ? [['gone', 'Unreachable: host not reporting, last known']] : [])].map(([k, w]) => `<span><span class="st ${CRSIGN[k][0]}">${I(CRSIGN[k][1])}</span>${w}</span>`).join('')}<span><svg viewBox="0 0 22 14"><path d="M3 2V12M7 2V12M11 2V12M15 2V12" stroke="var(--accent)" stroke-width="1.6"/></svg>A tally per free device</span><span><svg viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.5" fill="none" stroke="var(--ink)" stroke-width="1.6"/></svg>A ring per device being checked</span><span><svg viewBox="0 0 22 14"><path d="M1 7H21" stroke="var(--muted)"/><rect x="8" y="3.5" width="7" height="7" fill="var(--warning)"/></svg>A block on the line: no heartbeat for that long</span></div>`;

V.home = { title: 'Control room', demo: worldDemo, live: worldLive(board), pic: '#heroBox',
  render: () => worldHome({ title: 'Control room', heroTitle: 'The board', heroNote: 'Grey is normal. Only what needs a person is drawn.', hero: board, legend: boardLegend, stale: 'flagged as unreachable, with their last known state', firstPic: boardFirst, firstTitle: 'The board is empty', first: 'Each host appears here as a bar as soon as it reports, with a flag for anything that needs a person.' }) };

/* the sign: a lamp, as a window on an alarm panel. Clear: dark. Tail risk: striped. Clash: lit, with a heavy frame. */
const crGlyph = k => k === 'clash' ? '<rect class="lw x" x="6.5" y="1.8" width="17" height="12.4" rx="1.6"/>' : k === 'tail' ? '<rect class="lw t" x="7" y="2.3" width="16" height="11.4" rx="1.4"/><path class="ls" d="M9.2 12.2L12.6 3.8M13.4 12.2L16.8 3.8M17.6 12.2L21 3.8"/>' : '<rect class="lw" x="7" y="2.3" width="16" height="11.4" rx="1.4"/>';
setGlyph(crGlyph);

/* the run as a lamp panel: a window per feature. A feature that passed is a dark window with its count; one with a failure is lit. */
constel = function (run, sc) {
  const feats = [...new Set(sc.map(s => s.feature))], key = (cls, w) => `<span><i class="crk ${cls}" aria-hidden="true">${cls === 'failed' || cls === 'broken' ? '7' : ''}</i>${w}</span>`;
  return `<div class="crwins" role="group" aria-label="Scenarios as a lamp panel: a window per feature, dark when every test passed, lit when one did not">${feats.map(f => {
    const g = sc.filter(s => s.feature === f), bad = g.filter(s => s.status === 'failed' || s.status === 'broken').length, pass = g.filter(s => s.status === 'passed').length, live = g.some(s => s.status === 'running' || s.status === 'pending');
    return `<div class="crwin${bad ? ' lit' : ''}"><div class="row wrap tight"><span class="strong">${f}</span><span class="xs ${bad ? 'crlitw' : 'muted'}">${bad ? `${bad} of ${g.length} did not pass` : live ? `${pass} of ${g.length} passed so far` : `${pass} passed`}</span></div><div class="crmarks">${g.map(s => `<button class="crk ${s.status}" ${markAttrs(s)}>${s.status === 'failed' || s.status === 'broken' ? `<span class="num" aria-hidden="true">${s.n + 1}</span>` : ''}</button>`).join('')}</div></div>`; }).join('')}</div>
<div class="legend" aria-hidden="true">${key('passed', 'Passed: a dark mark')}${key('failed', 'Failed: lit, with its number')}${key('broken', 'Could not run: striped, with its number')}${key('skipped', 'Skipped: a dashed outline')}${run.live ? key('running', 'Running now') + key('pending', 'Not started') : ''}<span>A window is lit when one of its tests did not pass.</span></div>`;
};
