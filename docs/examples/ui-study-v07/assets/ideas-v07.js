/* ideas-v07.js: thirteen component ideas new in v07, one per part of the product (IDEAS.md, part 2).
   Each draws one component a new way. Each has a switch on the "Component ideas" page and, switched on, appears in place in every idea,
   old and new, on either sample lab. All are off unless switched on; while they are off every screen is exactly what it was.
   Where an idea needs data the sample lab does not keep (twenty past runs, the pace of earlier runs, the age of the last frame, a target
   build, a day of events), it is invented here from fixed seeds, and its panel says so. Loaded last, after any world-*.js. */
'use strict';
const CI7 = ['hall', 'freebar', 'frameage', 'pace', 'reasons', 'replay', 'silence', 'shelves', 'noise', 'episodes', 'crumbs', 'ageing', 'morning'];
{ const on = (new URLSearchParams(location.search).get('ci') || '').split('-'); CI7.forEach(k => { S.ci[k] = on.includes(k); }); }
const ci7 = k => !!S.ci[k];
const goneDev = d => staleId() === d.host;
const minsLeft = r => r.stage === 'executing' && r.done ? r.elapsed / r.done * (r.total - r.done) / 60 : 12;
const forMin = m => m >= 60 ? `${Math.floor(m / 60)} h ${pad(Math.round(m % 60))} min` : `${Math.max(1, Math.round(m))} min`;
const svgI = inner => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
const NEW7 = '<span class="tag new7">New in v07</span>';
const sign7 = (cls, inner, word) => `<span class="st ${cls}">${svgI(inner)}${word}</span>`;

/* ================= 1. Hall arrow: the big number, an arrow and the next change ================= */
/* What will change the free count from now: a free device taken by its next fire, a busy one freed when its run ends (unless a queued
   run is waiting for it), one being checked freed when its check passes. A device on a host that is not reporting is left out: nobody knows. */
function freeChanges() {
  const sh = staleId(), out = [];
  DEVICES.forEach(d => {
    if (d.host === sh) return;
    if (d.state === 'available') { const nb = nextBooking(d); if (nb) out.push({ at: nb.a, by: -1, why: `${nb.name} takes ${d.name}` }); }
    else if (d.state === 'inuse') { const r = runOf(d); if (r && !RUNS.some(q => q.status === 'queued' && q.dev === d.id)) out.push({ at: NOW + minsLeft(r), by: 1, why: `${r.name} should end on ${d.name}` }); }
    else if (d.state === 'smoke') out.push({ at: NOW + 1, by: 1, why: `${d.name} should pass its check` });
  });
  return out.sort((a, b) => a.at - b.at);
}
const HARROW = { up: '<path d="M12 3l8 9h-5v9H9v-9H4z" fill="currentColor"/>', down: '<path d="M12 21l8-9h-5V3H9v9H4z" fill="currentColor"/>', level: '<path d="M3 8.5h18M3 15.5h18" stroke-width="3"/>' };
function hall() {
  const ch = freeChanges(), soon = ch.filter(c => c.at <= NOW + 30), net = soon.reduce((s, c) => s + c.by, 0), n = freeCount(), f = ch[0];
  const dir = net > 0 ? 'up' : net < 0 ? 'down' : 'level', word = { up: 'Rising', down: 'Falling', level: 'Holding' }[dir];
  const line = f ? `${n + f.by} at ${hm(f.at)}: ${esc(f.why)}${soon.length > 1 ? `, then ${plural(soon.length - 1, 'more change')} by ${hm(soon[soon.length - 1].at)}` : ''}.` : 'Nothing is due to change it today.';
  return `<div class="hall ${dir}"><svg class="harrow" viewBox="0 0 24 24" aria-hidden="true">${HARROW[dir]}</svg><p><span class="strong">${word} in the next 30 min.</span> ${line}</p></div>`;
}
const baseHomeLit7 = homeLit;
homeLit = function () { const html = baseHomeLit7(); return ci7('hall') ? html.replace('</small></div>', m => m + hall()) : html; };

/* ================= 2. Free-time bar: now to midnight, solid while free ================= */
function dayBookings(d) {
  const out = [], run = runOf(d);
  if (d.state === 'inuse' && run) out.push({ a: NOW, b: NOW + minsLeft(run), name: run.name, now: 1 });
  RUNS.filter(q => q.status === 'queued' && q.dev === d.id).forEach(q => { const a = out.length ? out[out.length - 1].b : NOW; out.push({ a, b: a + 10, name: q.name + ', queued', now: 1 }); });
  if (d.state === 'smoke') out.push({ a: NOW, b: NOW + 1, name: 'its check', now: 1 });
  SCHEDULES.forEach(s => { if (!s.enabled || !s.days.includes(0) || !s.devs.includes(d.id)) return; s.times.forEach(t => { const m = toMin(t); if (m > NOW) out.push({ a: m, b: Math.min(1440, m + (s.p50 || 30)), name: s.name, every: s.every }); }); });
  return out.sort((x, y) => x.a - y.a);
}
function freeWords(d) {
  const bk = dayBookings(d), first = bk.find(b => !b.now), busy = bk.filter(b => b.now), end = busy.length ? busy[busy.length - 1].b : NOW;
  const then = first ? `${hm(first.a)}, then ${first.name}${first.every ? ` every ${everyWord(first.every)}` : ''}` : '';
  if (busy.length) return [`${d.state === 'smoke' ? 'Being checked for about a minute' : `Busy until about ${hm(end)}`}${first ? `, then free until ${then}` : ', then free all day'}`, d.state === 'smoke' ? `checked by ${hm(end)}` : `busy to ${hm(end)}`];
  return first ? [`Free for ${forMin(first.a - NOW)}, until ${then}`, `until ${hm(first.a)}`] : ['Free all day', 'all day'];
}
function freeBar(d, inTable) {
  const unk = goneDev(d) ? `Last known: ${ST[d.state][2].toLowerCase()}. No bar while ${host(d.host).name} is not reporting.` : d.state === 'offline' ? 'Offline: no free time to show.' : d.state === 'maintenance' ? 'In maintenance: not free today.' : null;
  if (unk) return `<div class="ftb unk${inTable ? ' t' : ''}"><span class="ftrack none" aria-hidden="true"></span><span class="xs muted">${unk}</span></div>`;
  const bk = dayBookings(d), span = 1440 - NOW, x = m => (Math.min(1440, Math.max(NOW, m)) - NOW) / span * 100, free = []; let cur = NOW;
  bk.forEach(b => { if (b.a > cur) free.push([cur, b.a]); cur = Math.max(cur, b.b); }); if (cur < 1440) free.push([cur, 1440]);
  const seg = (cls, a, b) => `<i class="${cls}" style="left:${x(a).toFixed(2)}%;width:${Math.max(0.7, x(b) - x(a)).toFixed(2)}%"></i>`, [say, short] = freeWords(d);
  return `<div class="ftb${inTable ? ' t' : ''}"><span class="ftrack" role="img" aria-label="Today from ${hm(NOW)} to midnight: ${esc(say)}">${free.map(f => seg('fr', f[0], f[1])).join('')}${bk.map(b => seg(b.now ? 'bn' : 'bk', b.a, b.b)).join('')}</span><span class="xs${inTable ? ' muted' : ''}">${esc(inTable ? short : say)}</span></div>`;
}
const baseDevCard7 = devCard;
devCard = function (d) {
  const html = baseDevCard7(d); if (!ci7('freebar')) return html;
  return html.replace(`<dt>Free</dt><dd>${freeLine(d)}</dd>`, '').replace('</dl>', m => m + freeBar(d));
};
const baseDevList7 = devList;
devList = function () {
  const html = baseDevList7(); if (!ci7('freebar') || S.dv.view !== 'table' || !html.includes('<table')) return html;
  const x = m => ((m - NOW) / (1440 - NOW) * 100).toFixed(1);
  let out = html.replace('<th>Now</th>', () => `<th>Now</th><th class="fth"><span>Free today</span><span class="faxis" aria-hidden="true"><span style="left:0">now</span>${[16, 20].map(h => `<span style="left:${x(h * 60)}%">${h}:00</span>`).join('')}</span></th>`);
  devFiltered().forEach(d => { const cell = `<td><a class="btn sm" href="#/device/${d.id}">Open</a></td></tr>`; out = out.replace(cell, () => `<td class="ftd">${freeBar(d, true)}</td>` + cell); });
  return out;
};
/* on the devices page "Show state" gains one agent stale while the bar is on, to show a device whose host is silent */
{ const base = V.devices.demo; Object.defineProperty(V.devices, 'demo', { configurable: true, get: () => ci7('freebar') ? [...base, ['stale', 'One agent stale']] : base }); }

/* ================= 3. Frame age line: under the live picture, a verdict from the age of the last frame ================= */
const FAGE = { live: ['live', '<circle cx="12" cy="12" r="6" fill="currentColor"/>'], behind: ['warn', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>'], frozen: ['warn', '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/>'], lost: ['bad', '<path d="M6 6l12 12M18 6L6 18"/>'], wait: ['off', '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/>'] };
function frameAge(d) {
  const dm = demo();
  if (d.state === 'offline') return ['lost', `No picture since ${hm(NOW - d.seen / 60)}`, 'The device stopped answering.'];
  if (dm === 'connecting') return ['wait', 'Connecting', 'No frame has arrived yet.'];
  if (dm === 'lost') return ['lost', `Lost at ${hm(NOW)}`, 'The stream dropped; the run is not affected.'];
  if (dm === 'frozen') return ['frozen', 'Frozen for 14 s', 'Connected, but no new frame for 14 s. The capture may have stalled; the device may still be working.'];
  if (dm === 'behind') return ['behind', 'Behind 2 s', 'Frames arrive 2.4 s late: fine to watch, slow to drive.'];
  return ['live', 'Live', 'The last frame is 0.2 s old.'];
}
function frameLine(d) {
  const [k, word, why] = frameAge(d), lag = { behind: 2, frozen: 14 }[k] || 0;
  return `<div class="fage ${k}">${sign7(FAGE[k][0], FAGE[k][1], word)}<span class="xs">${why}</span><span class="xs muted num">${k === 'lost' || k === 'wait' ? 'Device clock: no reading' : `Device clock ${clock(NOW * 60 + 5 - lag)} · yours ${clock(NOW * 60 + 5)}`}</span></div>`;
}
{ const base = V.device.demo; Object.defineProperty(V.device, 'demo', { configurable: true, get: () => ci7('frameage') ? [...base, ['behind', 'Picture behind'], ['frozen', 'Picture frozen']] : base }); }
const baseDevice7 = V.device.render;
V.device.render = function (a) {
  let html = baseDevice7.call(this, a); if (!ci7('frameage')) return html;
  const d = dev(a[0]) || DEVICES[0], [k, word] = frameAge(d), liveNote = `${st('running', 'Live')} · 24 frames a second · 180 ms behind`;
  if (k === 'behind' || k === 'frozen') html = html.replace(liveNote, () => sign7(FAGE[k][0], FAGE[k][1], word));
  return html.replace(/<p class="xs muted">(Other people can watch this same stream; one capture is shared\.|Viewing only\. Touch from the browser is not built yet\.)<\/p>/, m => frameLine(d) + m);
};

/* ================= 4. Pace band: where earlier runs of this suite stood at each minute ================= */
const PACE0 = {}; RUNS.forEach(r => { if (r.stage === 'executing' && r.done) PACE0[r.id] = r.done / (r.elapsed / 60); });
/* invented: how fast earlier runs of the same suite went, as a share of this run's opening pace (1.3 = 30% faster) */
const EARLIER = { 'Checkout regression': [1.24, 1.36, 1.3, 1.42, 1.19], 'Account regression': [0.9, 1.06, 0.97, 1.1, 0.94], 'Install check': [1.0, 1.1] };
function paceOf(r) {
  if (r.status !== 'running' || r.stage !== 'executing' || !r.done) return { wait: true };
  const f = EARLIER[r.name] || []; if (f.length < 3) return { few: f.length };
  const base = PACE0[r.id] || r.done / (r.elapsed / 60), rates = f.map(q => base * q), tNow = r.elapsed / 60, at = t => rates.map(q => Math.min(r.total, q * t));
  const lo = t => Math.min(...at(t)), hi = t => Math.max(...at(t)), rate = r.done / tNow, end = tNow + (r.total - r.done) / rate, ends = rates.map(q => r.total / q);
  const verdict = r.done < lo(tNow) - 0.5 ? 'slow' : r.done > hi(tNow) + 0.5 ? 'fast' : 'on';
  return { rates, tNow, lo, hi, end, ends, T: Math.max(end, ...ends) * 1.05, verdict };
}
const PACEW = { slow: ['warn', 'Slower than usual'], on: ['live', 'On pace'], fast: ['ok', 'Faster than usual'] };
function paceWords(r, p) {
  if (p.wait) return r.status === 'queued' ? 'Queued: the band starts when its tests start.' : `In “${stageName(r.stage)}”: the band starts when its tests start.`;
  if (p.few != null) return `Only ${plural(p.few, 'earlier run')} of this suite: a band needs three, so only this run's count is shown (${r.done} of ${r.total}).`;
  return `${PACEW[p.verdict][1]}: ${r.done} of ${r.total} done after ${forMin(p.tNow)}; earlier runs had ${Math.round(p.lo(p.tNow))} to ${Math.round(p.hi(p.tNow))} done by then. At this pace it ends about ${hm(NOW - p.tNow + p.end)}; earlier runs took ${forMin(Math.min(...p.ends))} to ${forMin(Math.max(...p.ends))}.`;
}
function paceBand(r) {
  const p = paceOf(r), words = paceWords(r, p);
  if (!p.rates) return `<div class="pace"><div>${sign7('off', '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/>', 'No band yet')}</div><p>${words}</p></div>`;
  const X = t => t / p.T * 100, Y = v => (1 - v / r.total) * 100, N = 24, ts = Array.from({ length: N + 1 }, (_, i) => i / N * p.T);
  const band = ts.map(t => `${X(t).toFixed(2)},${Y(p.hi(t)).toFixed(2)}`).join(' ') + ' ' + ts.slice().reverse().map(t => `${X(t).toFixed(2)},${Y(p.lo(t)).toFixed(2)}`).join(' ');
  const shapes = `<line class="gr" x1="0" x2="100" y1="0" y2="0"/><line class="gr" x1="0" x2="100" y1="100" y2="100"/><polygon class="pband" points="${band}"/><polyline class="ln" points="0,100 ${X(p.tNow).toFixed(2)},${Y(r.done).toFixed(2)}"/><polyline class="pj" points="${X(p.tNow).toFixed(2)},${Y(r.done).toFixed(2)} ${X(p.end).toFixed(2)},0"/>`;
  return `<div class="pace ${p.verdict}"><div>${sign7(PACEW[p.verdict][0], p.verdict === 'slow' ? '<path d="M12 21l8-9h-5V3H9v9H4z" fill="currentColor"/>' : p.verdict === 'fast' ? '<path d="M12 3l8 9h-5v9H9v-9H4z" fill="currentColor"/>' : '<path d="M3 8.5h18M3 15.5h18" stroke-width="3"/>', PACEW[p.verdict][1])}</div><p>${esc(words.slice(words.indexOf(':') + 2))}</p>
${chartFrame(shapes, { aria: esc(words), yt: [[0, r.total], [100, 0]], dot: [X(p.tNow), Y(r.done)], xl: 'start', xr: `${Math.round(p.T)} min` })}
<div class="legend" aria-hidden="true"><span><i class="pk band"></i>Where ${p.rates.length} earlier runs stood</span><span><i class="pk line"></i>This run; dashed at its present pace</span></div></div>`;
}
/* the same verdict on a live run card, as one bar: the earlier runs' range by now, and this run's count on it */
function paceMini(r) {
  const p = paceOf(r);
  if (!p.rates) return `<p class="xs muted pacemini">${paceWords(r, p)}</p>`;
  const lo = p.lo(p.tNow), hi = p.hi(p.tNow), X = v => (v / r.total * 100).toFixed(1);
  return `<div class="pacemini">${sign7(PACEW[p.verdict][0], '<circle cx="12" cy="12" r="5" fill="currentColor"/>', PACEW[p.verdict][1])}<span class="pbar" role="img" aria-label="${esc(paceWords(r, p))}"><i class="rng" style="left:${X(lo)}%;width:${Math.max(1, X(hi) - X(lo))}%"></i><i class="me" style="left:${X(r.done)}%"></i></span><span class="xs muted num">earlier ${Math.round(lo)}–${Math.round(hi)}</span></div>`;
}
/* in place: the live run page's Overview gets the band, and a finished run that did not pass gets its reason rows (5, below) */
const RUNANCHOR = '<section class="panel flush"><div class="ph"><h2>Stages</h2></div>';
const baseRun7 = V.run.render;
V.run.render = function (a) {
  let html = baseRun7.call(this, a); const run = runInfo(a[0]);
  if ((a[1] || 'overview') !== 'overview' || run.diedAt) return html;
  if (ci7('pace') && run.live) html = html.replace(RUNANCHOR, m => `<section class="panel"><div class="ph"><h2>Pace</h2><span class="note">Against earlier runs of this suite</span></div><div id="ciPace">${paceBand(run)}</div></section>` + m);
  if (ci7('reasons') && !run.live && run.status !== 'passed') { const g = reasonGroups(scenFor(run)); if (g.length) html = html.replace(RUNANCHOR, m => `<section class="panel"><div class="ph"><h2>Why it did not pass</h2><span class="note">${plural(g.length, 'reason')}, the biggest first</span></div>${reasonRows(g, true)}</section>` + m); }
  return html;
};
const baseRunLive7 = V.run.live;
V.run.live = function (a) { baseRunLive7.call(this, a); const run = runInfo(a[0]); if (ci7('pace') && run.live && (a[1] || 'overview') === 'overview') part('ciPace', paceBand(run)); };
const baseStageLine7 = stageLine;
stageLine = r => baseStageLine7(r) + (ci7('pace') ? paceMini(r) : '');

/* ================= 5. Reason rows: failures by reason, not by test ================= */
const KINDW = { test: ['bad', 'x', 'Tests failed'], infra: ['warn', 'alert', 'Lab problem'], precondition: ['warn', 'alert', 'Setup problem'] };
const kindOf = s => s.status === 'failed' ? 'test' : /session|device|respond/i.test((FAIL[s.id] || {}).msg || '') ? 'infra' : 'precondition';
const normMsg = m => m.replace(/"[^"]*"/g, '"…"').replace(/\b\d+(\.\d+)?\b/g, 'N');   /* the same message with other numbers or names is the same reason */
function reasonGroups(sc) {
  const g = [];
  sc.filter(s => (s.status === 'failed' || s.status === 'broken') && FAIL[s.id]).forEach(s => { const k = kindOf(s), key = k + '|' + normMsg(FAIL[s.id].msg); let r = g.find(x => x.key === key); if (!r) g.push(r = { key, kind: k, msg: FAIL[s.id].msg, tests: [] }); r.tests.push(s); });
  return g.sort((a, b) => b.tests.length - a.tests.length || (a.kind === 'test' ? -1 : 1));
}
function reasonRows(groups, live) {
  const cnt = k => groups.filter(r => (r.kind === 'test') === k).reduce((s, r) => s + r.tests.length, 0);
  const dot = s => live ? `<button class="rdot ${s.status}" data-a="rtOpenFail" data-v="${s.id}" aria-label="Open scenario ${s.n + 1}, ${esc(s.name)}" title="${s.n + 1}. ${esc(s.name)}"><i></i></button>` : `<span class="rdot ${s.status}" aria-hidden="true"><i></i></span>`;
  return `<ul class="reasons">${groups.map(r => `<li><span class="rk7">${st(KINDW[r.kind][0] === 'bad' ? 'failed' : 'broken', KINDW[r.kind][2])}</span><span class="rmsg">${esc(r.msg.replace(/\.$/, ''))}</span><span class="rdots7"${live ? ` role="group" aria-label="${plural(r.tests.length, 'test')} hit this"` : ''}>${r.tests.map(dot).join('')}<span class="num xs muted">${plural(r.tests.length, 'test')}</span></span></li>`).join('')}</ul>
<p class="xs muted">${cnt(true) ? `${plural(cnt(true), 'test')} counted against the pass rate: they ran and a check was wrong.` : 'No test counts against the pass rate.'} ${cnt(false) ? `${plural(cnt(false), 'test')} not counted: a lab or setup problem says nothing about the app.` : 'No lab or setup problem.'}</p>`;
}

/* ================= 6. Replay dots: the earlier run's last twenty runs, against the later start ================= */
const ZQ = [-1.96, -1.44, -1.15, -0.935, -0.755, -0.598, -0.454, -0.319, -0.189, -0.063, 0.063, 0.189, 0.319, 0.454, 0.598, 0.755, 0.935, 1.15, 1.44, 1.96];
/* invented: twenty past lengths whose middle is the usual length and whose 9-in-10 point is the slow day, in a fixed shuffled order */
function past20(p50, p90, seed) {
  const s = Math.log(Math.max(p90, p50 + 1) / Math.max(1, p50)) / 1.2816, g = rng(seed), out = ZQ.map(z => Math.max(1, p50) * Math.exp(s * z));
  for (let i = 19; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
function replayHtml(pr, mini) {
  if (!pr) return `<div class="replay"><span class="xs muted">No other booking within 12 h of its fires: nothing to replay.</span></div>`;
  const ds = past20(pr.e.p50, pr.e.p90, pr.e.name.length * 31 + Math.round(pr.gap)), met = ds.filter(v => v > pr.gap).length, say = `${pr.e.name}, its last 20 runs: ${met} were still going ${forMin(pr.gap)} after they started, when ${pr.later} starts`;
  return `<div class="replay${mini ? ' mini' : ''}"><span class="rdots" role="img" aria-label="${esc(say)}">${ds.map(v => `<i${v > pr.gap ? ' class="m"' : ''}></i>`).join('')}</span><span class="xs"><span class="strong">Would have met on ${met} of 20.</span>${mini ? '' : ` ${esc(pr.e.name)}'s last 20 runs, replayed against a start ${forMin(pr.gap)} after it.`}</span></div>`;
}
/* which pair the verdict is about: its worst overlap, or with none the tightest neighbour within 12 h */
function verdictPair(P, res) {
  const w = res.worst, me = P.name || 'this schedule';
  if (w && w.self) return { e: { name: me, p50: res.l50, p90: res.l90 }, gap: w.a - w.oa, later: `its ${w.t} fire` };
  if (w && w.oa <= w.a) return { e: { name: w.other.replace(', running now', ''), p50: Math.max(1, w.om - w.oa), p90: Math.max(1, w.until - w.oa) }, gap: w.a - w.oa, later: `${me} at ${w.t}` };
  if (w) return { e: { name: me, p50: res.l50, p90: res.l90 }, gap: w.oa - w.a, later: w.other };
  let best = null; const bks = otherBookings(P.id).filter(b => res.known.includes(b.dev));
  res.fires.filter(f => !f.past).forEach(f => bks.forEach(b => { const before = b.a <= f.a, gap = before ? f.a - b.a : b.a - f.a, p90 = before ? b.b - b.a : res.l90; if (gap >= 720) return; const ratio = gap / Math.max(1, p90); if (!best || ratio < best.ratio) best = { ratio, gap, e: before ? { name: b.name.replace(', running now', ''), p50: Math.max(1, b.m - b.a), p90: Math.max(1, b.b - b.a) } : { name: me, p50: res.l50, p90: res.l90 }, later: before ? `${me} at ${f.t}` : b.name }; }));
  return best;
}
const baseVerdict7 = verdictHtml;
verdictHtml = function (P, res, forced) {
  const html = baseVerdict7(P, res, forced); if (!ci7('replay') || !html.includes('<div class="week"')) return html;
  return html.replace('<div class="week"', m => replayHtml(verdictPair(P, res)) + m);
};
/* two schedules on one device: their tightest pair over the week, either way round */
function schedPair(s, x) {
  let best = null; const fires = q => q.days.flatMap(d => q.times.map(t => ({ a: d * 1440 + toMin(t), q })));
  fires(s).forEach(f => fires(x).forEach(g => { const [e, l] = f.a <= g.a ? [f, g] : [g, f], gap = l.a - e.a; if (gap >= 720) return; const ratio = gap / Math.max(1, e.q.p90 || 30); if (!best || ratio < best.ratio) best = { ratio, gap, e: { name: e.q.name, p50: e.q.p50 || 30, p90: e.q.p90 || 30 }, later: l.q.name }; }));
  return best;
}
const baseSchedule7 = V.schedule.render;
V.schedule.render = function (a) {
  let html = baseSchedule7.call(this, a); const s = sched(a[0]) || SCHEDULES[0], at = html.indexOf('<h2>Also on this device</h2>');
  if (!ci7('replay') || !REAL || at < 0) return html;
  let tail = html.slice(at);
  SCHEDULES.filter(x => x.dev === s.dev && x.id !== s.id && x.enabled && s.enabled).forEach(x => { const i = tail.indexOf(`<a href="#/schedule/${x.id}">${esc(x.name)}</a>`), j = i < 0 ? -1 : tail.indexOf('</span>', i) + 7; if (j > 6) tail = tail.slice(0, j) + replayHtml(schedPair(s, x), true) + tail.slice(j); });
  return html.slice(0, at) + tail;
};

/* ================= 7. Silence ruler: the last hour, where only silences are drawn ================= */
function silenceGaps(h, open) {
  const miss = new Set(h.missed || []); if (open) for (let i = 60 - open; i < 60; i++) miss.add(i);
  const gaps = []; let s = -1;
  for (let i = 0; i <= 60; i++) { const m = i < 60 && miss.has(i); if (m && s < 0) s = i; if (!m && s >= 0) { gaps.push({ a: s, b: i, open: !!open && i === 60 }); s = -1; } }
  return gaps;
}
function silenceSay(h, open) {
  const gaps = silenceGaps(h, open), long = gaps.slice().sort((x, y) => (y.b - y.a) - (x.b - x.a) || y.b - x.b)[0], o = gaps.find(g => g.open), done = gaps.filter(g => !g.open);
  if (!gaps.length) return 'No gaps in the last hour';
  if (o) return `Silent for ${o.b - o.a} min now, still going${done.length ? `; ${plural(done.length, 'earlier gap')}` : ''}`;
  return gaps.length === 1 ? `1 gap in the last hour: ${long.b - long.a} min, ended ${hm(NOW - (60 - long.b))}` : `${gaps.length} gaps in the last hour, the longer ${long.b - long.a} min, ended ${hm(NOW - (60 - long.b))}`;
}
function ruler(h, open) {
  const gaps = silenceGaps(h, open), say = silenceSay(h, open), kept = [];
  gaps.slice().sort((x, y) => (y.b - y.a) - (x.b - x.a)).forEach(g => { const c = (g.a + g.b) / 2; if (kept.every(k => Math.abs((k.a + k.b) / 2 - c) >= 13)) kept.push(g); });
  return `<div class="sruler"><span class="srl" role="img" aria-label="${say}">${[0, 10, 20, 30, 40, 50, 60].map(m => `<i class="tk" style="left:${(m / 60 * 100).toFixed(2)}%"></i>`).join('')}${gaps.map(g => `<i class="gap${g.open ? ' open' : ''}" style="left:${(g.a / 60 * 100).toFixed(2)}%;width:${((g.b - g.a) / 60 * 100).toFixed(2)}%"></i>`).join('')}${kept.map(g => `<b style="left:${(Math.min(88, Math.max(8, (g.a + g.b) / 2 / 60 * 100))).toFixed(1)}%">${g.b - g.a} min</b>`).join('')}</span><span class="srends xs muted" aria-hidden="true"><span>1 h ago</span><span>now</span></span><span class="xs${open ? '' : ' muted'}">${say}</span></div>`;
}
const baseFleet7 = V.fleet.render;
V.fleet.render = function (a) {
  let html = baseFleet7.call(this, a);
  if (ci7('silence') && demo() !== 'loading') HOSTS.forEach(h => { const was = `${beats(h)}<div class="xs muted">${h.missed.length ? h.missed.length + ' missed' : 'None missed'}</div>`; html = html.replace(was, () => ruler(h, demo() === 'stale' && h.id === 'east' ? STALE_MIN : 0)); });
  if (ci7('ageing') && demo() !== 'loading') html = ageFleet(html);
  return html;
};

/* ================= 8. Build shelves: which build each device runs ================= */
const TARGET = { Android: 412, iOS: 412 };   /* invented: the build each platform's devices should run */
function shelves(plat) {
  const ns = [...new Set(BUILDS.filter(b => b.plat === plat).map(b => b.n))].sort((x, y) => y - x), devs = DEVICES.filter(d => d.plat === plat), t = TARGET[plat];
  const chip = d => { const g = goneDev(d); return `<a class="shc${g ? ' gone' : ''}" href="#/device/${d.id}" aria-label="${esc(d.name)}, ${g ? 'last known: ' : ''}${ST[d.state][2].toLowerCase()}">${g ? I('unknown') : ''}<span>${esc(d.name)}</span>${g ? '<span class="xs muted">last known</span>' : ''}</a>`; };
  const onT = devs.filter(d => d.app.code === t && !goneDev(d)).length, behind = devs.filter(d => d.app.code < t), gone = devs.filter(goneDev);
  return `<div class="shelves"><p class="strong">${onT} of ${devs.length} ${plat} devices run the target build ${t}.${behind.length ? ` ${plural(behind.length, 'device')} behind.` : ''}${gone.length ? ` ${gone.length} on a host that is not reporting: last known only.` : ''}</p>
<ul>${ns.map(n => { const b = BUILDS.find(x => x.plat === plat && x.n === n), on = devs.filter(d => d.app.code === n); return `<li class="shelf${n === t ? ' tgt' : ''}"><div class="shl"><span class="strong num">${n}</span><span class="xs">${b.ver} · ${b.type}</span>${n === t ? `<span class="tag accent">${svgI('<path d="M6 21V4h11l-2 4 2 4H6"/>')}Target</span>` : ''}${st(b.sum)}</div><div class="shp">${on.length ? on.map(chip).join('') : `<span class="xs muted">${n > t ? 'No device: newer than the target' : 'No device'}</span>`}</div></li>`; }).join('')}
<li class="shelf none"><div class="shl"><span class="strong">No app</span></div><div class="shp"><span class="xs muted">${devs.some(d => !d.app) ? '' : `Every ${plat} device has the app.`}</span></div></li></ul></div>`;
}
{ const base = V.build.demo || []; Object.defineProperty(V.build, 'demo', { configurable: true, get: () => ci7('shelves') ? [...base, ['stale', 'One agent stale']] : base }); }
const baseBuild7 = V.build.render;
V.build.render = function (a) {
  const html = baseBuild7.call(this, a); if (!ci7('shelves')) return html;
  const b = BUILDS.find(x => buildId(x) === a[0]) || BUILDS[2];
  return html.replace('<div class="split">', m => `<section class="panel"><div class="ph"><h2>Which build each device runs</h2><span class="note">Sample Shop · ${b.plat}; newest on top</span></div>${shelves(b.plat)}</section>` + m);
};

/* ================= 9. Noise band: a band that is wide on thin days ================= */
/* invented: thirty days of results; weekends have few runs. One weekday fell below its band. */
const NOISE = (() => { const g = rng(77), out = []; for (let i = 0; i < 30; i++) { const back = 29 - i, wd = ['Thu', 'Wed', 'Tue', 'Mon', 'Sun', 'Sat', 'Fri'][back % 7], we = wd === 'Sat' || wd === 'Sun', runs = we ? 2 + Math.floor(g() * 3) : 9 + Math.floor(g() * 7); let p = 0.915 + (g() - 0.5) * 0.04; if (i === 20) p = 0.84; if (i === 24) p = 0.845; const n = runs * 40; out.push({ i, wd, date: i <= 26 ? `${wd} ${4 + i} Nov` : `${wd} ${i - 26} Dec`, runs, n, pass: Math.round(p * n) }); } return out; })();
function noiseBand() {
  const tot = NOISE.reduce((s, d) => s + d.n, 0), pb = NOISE.reduce((s, d) => s + d.pass, 0) / tot, lim = d => 3 * Math.sqrt(pb * (1 - pb) / d.n);
  const Y = p => (1 - (p - 0.7) / 0.3) * 100, X = i => i / 30 * 100, rate = d => d.pass / d.n, out = NOISE.filter(d => rate(d) < pb - lim(d));
  const up = NOISE.map(d => `${X(d.i).toFixed(2)},${Y(Math.min(1, pb + lim(d))).toFixed(2)} ${X(d.i + 1).toFixed(2)},${Y(Math.min(1, pb + lim(d))).toFixed(2)}`).join(' '), dn = NOISE.slice().reverse().map(d => `${X(d.i + 1).toFixed(2)},${Y(pb - lim(d)).toFixed(2)} ${X(d.i).toFixed(2)},${Y(pb - lim(d)).toFixed(2)}`).join(' ');
  const shapes = `${[0, 50, 100].map(p => `<line class="gr" x1="0" x2="100" y1="${p}" y2="${p}"/>`).join('')}<polygon class="nb" points="${up} ${dn}"/><line class="nc" x1="0" x2="100" y1="${Y(pb).toFixed(2)}" y2="${Y(pb).toFixed(2)}"/>`;
  const thin = NOISE.filter(d => d.runs <= 4), say = `Pass rate per day for 30 days, inside a band that is wide on thin days. ${out.length ? out.map(d => `${d.date}: ${Math.round(rate(d) * 100)}% of ${d.runs} runs, lower than usual`).join('; ') + '.' : 'No day fell outside its band.'}`;
  const pts = NOISE.map(d => { const o = out.includes(d); return `<span class="np${o ? ' out' : ''}" style="left:${X(d.i + 0.5).toFixed(2)}%;top:${Y(rate(d)).toFixed(2)}%"></span>${o ? `<span class="npl" style="left:${Math.min(84, Math.max(12, X(d.i + 0.5))).toFixed(2)}%;top:${Y(rate(d)).toFixed(2)}%">lower than usual</span>` : ''}`; }).join('');
  return chartFrame(shapes, { aria: esc(say), yt: [[0, '100%'], [50, 85], [100, 70]], xl: '30 days ago', xr: 'today' }).replace('</div><div class="xl">', m => pts + m).replace('class="chart"', 'class="chart nband"')
    + `<p class="xs">${out.map(d => `<span class="strong">${d.date}: ${Math.round(rate(d) * 100)}% of ${d.runs} runs, lower than usual.</span>`).join(' ')} The band is where a day's rate can land by chance, given how many runs it had: wide on the ${thin.length} thin days (2 to 4 runs), narrow on busy ones. A weekend dip inside its band is noise.</p>`;
}
const baseTrend7 = trend;
trend = () => ci7('noise') ? noiseBand() : baseTrend7();

/* ================= 10. Episode lines: repeats fold into one line ================= */
/* invented: today's raw events, built from the lab's own state; each has a key, and events with one key fold into one episode */
function rawEvents() {
  const ev = [], add = (t, key, kind, one, many, open) => ev.push({ t, key, kind, one, many, open: !!open });
  DEVICES.filter(d => d.state === 'offline').forEach(d => add(NOW - Math.round(d.seen / 60), 'off' + d.id, 'device', `${d.name} went offline`, null, 1));
  HOSTS.filter(hostHot).forEach(h => [71, 52, 33, 14].forEach(m => add(NOW - m, 'hot' + h.id, 'fleet', `${h.name} above 90% ${hostPeak(h)[1]}`, n => `${h.name} above 90% ${hostPeak(h)[1]}: ${n} readings`, 1)));
  HOSTS.filter(h => h.missed.length).forEach(h => h.missed.forEach(i => add(NOW - (60 - i), 'beat' + h.id, 'fleet', `${h.name} missed a heartbeat`, n => `${h.name} missed ${n} heartbeats`)));
  if (REAL && sched('launch')) { const s = sched('launch'); for (let m = 0; m < NOW; m += s.every) add(m, 'fire' + s.id, 'schedule', `${s.name} fired on ${dev(s.dev).name}`, n => `${s.name} fired ${n} times on ${dev(s.dev).name}, all started`); }
  else SCHEDULES.filter(s => s.enabled && s.days.includes(0)).forEach(s => s.times.filter(t => toMin(t) < NOW).forEach(t => add(toMin(t), 'fire' + s.id, 'schedule', `${s.name} fired on ${plural(s.devs.length, 'device')}`, n => `${s.name} fired ${n} times`)));
  [[1, 'r2043', 'run', `Install check started on ${dev('i15').name}`], [72, 'r2039', 'run', 'Search smoke passed, 9 of 9'], [40, 'b413', 'build', 'Build 413 uploaded for Android and iOS'], [150, 'b409', 'build', 'Build 409 failed its file check']].forEach(([m, k, kind, one]) => add(NOW - m, k, kind, one));
  return ev;
}
function episodes() {
  const eps = [];
  rawEvents().sort((x, y) => x.t - y.t).forEach(e => { const p = eps.find(q => q.key === e.key && e.t - q.b <= 30); if (p) { p.n++; p.b = e.t; } else eps.push(Object.assign({ a: e.t, b: e.t, n: 1 }, e)); });
  return eps.sort((x, y) => (y.open - x.open) || (y.b - x.b));
}
function episodeList(eps) {
  return `<ul class="list episodes">${eps.map(p => { const text = p.n > 1 && p.many ? p.many(p.n) : p.one, gap = p.key.startsWith('fire') && p.n > 1 ? Math.round((p.b - p.a) / (p.n - 1)) : 0;
    const when = p.open ? `since ${hm(p.a)}` : p.n > 1 ? `${hm(p.a)} to ${hm(p.b)}` : hm(p.a), state = p.open ? sign7('bad', '<circle cx="12" cy="12" r="8.5"/>', `open, ${forMin(NOW - p.a)}`) : p.n > 1 && gap ? sign7('off', '<path d="M4 12h16"/>', `every ${gap} min`) : p.n > 1 ? sign7('ok', '<path d="M5 12.5l4.5 4.5L19 7.5"/>', `back since ${hm(p.b + 1)}`) : '';
    return `<li class="${p.open ? 'open' : ''}"><span class="grow">${esc(text)}</span>${p.n > 1 ? `<span class="tag num"><span aria-hidden="true">×</span>${p.n}<span class="sr"> events</span></span>` : ''}<span class="muted xs nowrap num">${when}</span>${state}</li>`; }).join('')}</ul>`;
}
const baseActivity7 = V.activity.render;
V.activity.render = function (a) {
  const html = baseActivity7.call(this, a); if (!ci7('episodes')) return html;
  const eps = episodes(), raw = rawEvents().length;
  return html.replace(/<section class="panel"><ul class="list">[\s\S]*<\/ul><\/section>$/, () => `<section class="panel"><div class="ph"><h2>Today, as episodes</h2><span class="note">${raw} events folded into ${eps.length} lines; open ones on top</span></div>${episodeList(eps)}<p class="xs muted">Events that repeat (a missed heartbeat, a fire every 30 min) are one line with a count, a span and a state. The events are invented for this mock.</p></section>`);
};

/* ================= 11. Sideways crumbs: the last crumb opens its siblings ================= */
function crumbSibs() {
  const { name, args } = route();
  if (name === 'device') return { kind: 'device', cur: (dev(args[0]) || DEVICES[0]).id, list: DEVICES.map(d => ({ id: d.id, label: d.name, sign: st(d.state), href: '#/device/' + d.id })) };
  if (name === 'run') return { kind: 'run', cur: runInfo(args[0]).id, list: [...RUNS, ...HISTORY].map(r => ({ id: r.id, label: `${r.name} · ${r.id}`, sign: st(r.status), href: '#/run/' + r.id })) };
  if (name === 'schedule') return { kind: 'schedule', cur: (sched(args[0]) || SCHEDULES[0]).id, list: SCHEDULES.map(s => ({ id: s.id, label: s.name, sign: st(s.enabled ? 'on' : 'paused'), href: '#/schedule/' + s.id })) };
  return null;
}
const CHEVL = '<path d="M15 5.5L8.5 12l6.5 6.5"/>';
function sideCrumbs() {
  const sb = crumbSibs(), el = $('#crumbs span[aria-current="page"]'); if (!sb || !el) return;
  const N = sb.list.length, i = Math.max(0, sb.list.findIndex(x => x.id === sb.cur)), prev = sb.list[(i - 1 + N) % N], next = sb.list[(i + 1) % N];
  el.outerHTML = `<div class="scw"><button class="scb" data-a="scOpen" aria-expanded="false" aria-controls="scMenu" aria-current="page">${esc(sb.list[i].label)}${I('chevd')}<span class="sr">, show the other ${sb.kind}s</span></button><span class="scp"><a class="btn sm ghost icon-btn" href="${prev.href}" aria-label="Previous ${sb.kind}: ${esc(prev.label)}">${svgI(CHEVL)}</a><span class="xs muted num nowrap">${i + 1} of ${N}</span><a class="btn sm ghost icon-btn" href="${next.href}" aria-label="Next ${sb.kind}: ${esc(next.label)}">${I('chevr')}</a></span>
<div class="scm" id="scMenu" hidden><label class="sr" for="scQ">Filter the ${sb.kind}s</label><input type="search" id="scQ" data-i="scQ" placeholder="Type to filter ${N} ${sb.kind}s" autocomplete="off" spellcheck="false"><ul>${sb.list.map((x, j) => `<li data-l="${esc(x.label.toLowerCase())}"><a href="${x.href}"${j === i ? ' aria-current="true"' : ''}>${x.sign}<span>${esc(x.label)}</span></a></li>`).join('')}</ul></div></div>`;
}
const scClose = focus => { const m = $('#scMenu'), b = $('#crumbs .scb'); if (!m || m.hidden) return; m.hidden = true; if (b) { b.setAttribute('aria-expanded', 'false'); if (focus) b.focus(); } };
A.scOpen = el => { const m = $('#scMenu'); if (!m) return; const open = m.hidden; m.hidden = !open; el.setAttribute('aria-expanded', String(open)); if (open) $('#scQ').focus(); };
A.scQ = el => { const q = el.value.trim().toLowerCase(); $$('#scMenu li').forEach(li => { li.hidden = !!q && !li.dataset.l.includes(q); }); };
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && $('#scMenu') && !$('#scMenu').hidden) { ev.preventDefault(); scClose(true); } });
document.addEventListener('click', ev => { if ($('#scMenu') && !$('#scMenu').hidden && !ev.target.closest('.scw')) scClose(false); });
const baseDraw7 = draw;
draw = function (keepScroll) { baseDraw7(keepScroll); if (ci7('crumbs')) sideCrumbs(); };

/* ================= 12. Ageing ladder: late, last known, lost ================= */
const LADDER = [
  ['late', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>', 'Late', 'A beat missed, under 2 min. Its signs stay, with their age. Its devices still count as free.'],
  ['known', '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9M12 17.2h.01"/>', 'Last known', 'No report for 2 min or more. Its signs are last known, in brackets; its devices are not counted as free.'],
  ['lost', '<path d="M4 7h16M4 12h16M4 17h10"/><path d="M17 15l4 4M21 15l-4 4"/>', 'Lost', 'No report for a day. Its devices fold into one line, which stays until the host returns or is removed.'],
];
function ladder(step, compact) {
  return `<ol class="ladder${compact ? ' compact' : ''}" aria-label="How a host that stops reporting is shown, in three steps">${LADDER.map((l, i) => `<li class="${l[0]}${l[0] === step ? ' cur' : ''}"${l[0] === step ? ' aria-current="step"' : ''}><span class="row tight">${svgI(l[1])}<span class="strong">${i + 1}. ${l[2]}</span>${l[0] === step ? '<span class="tag">now</span>' : ''}</span>${compact ? '' : `<span class="xs">${l[3]}</span>`}</li>`).join('')}</ol>`;
}
const AGE = { late: ['late', 'Late: no beat for 45 s', 'host-east has missed one heartbeat. Nothing changes yet: its devices keep their signs and still count as free.'], stale: ['known', 'Last known: no report for 14 min', 'host-east has not reported for 14 min. Its devices are shown as last known and are not counted as free.'], lost: ['lost', 'Lost: no report for 26 h', 'host-east has not reported since yesterday 08:10. Its 3 devices are folded into one line until it returns or is removed.'] };
{ const base = V.fleet.demo; Object.defineProperty(V.fleet, 'demo', { configurable: true, get: () => ci7('ageing') ? [base[0], ['late', 'An agent late (45 s)'], ['lost', 'An agent lost (26 h)'], ...base.slice(1)] : base }); }
function ageFleet(html) {
  const a = AGE[demo()], east = host('east');
  if (a && demo() !== 'stale') html = html.replace(st('fresh', `Beat ${east.beat} s ago`), st(demo() === 'late' ? 'pending' : 'stale', a[1]));
  const panel = `<section class="panel"><div class="ph"><h2>How a silent host is shown</h2><span class="note">${a ? 'host-east is at step ' + (LADDER.findIndex(l => l[0] === a[0]) + 1) + ' of 3' : 'Every host is reporting: none is on the ladder'}</span></div>${a ? `<p>${a[2]}</p>` : ''}${ladder(a ? a[0] : null)}</section>`;
  return html.replace(/<section class="lit"[\s\S]*?<\/section>/, m => m + panel);
}

/* ================= 13. Morning answer: on a phone, one sentence and the exceptions ================= */
function morning() {
  const sh = staleId(), att = attention(), fine = DEVICES.filter(d => d.host !== sh && ['available', 'inuse', 'smoke'].includes(d.state)).length, need = att.length;   /* every item it lists, red or amber: each needs a person */
  return `<section class="morning" aria-labelledby="mornH"><h2 id="mornH">This morning</h2><p class="strong">${fine} of ${DEVICES.length} devices fine. ${need ? `${plural(need, 'thing')} need${need === 1 ? 's' : ''} you.` : 'Nothing needs you.'}${sh ? ` ${host(sh).name} silent for ${STALE_MIN} min.` : ''}</p><p class="xs muted">As of ${hm(NOW)} today, updated ${S.fresh} s ago. Only the exceptions are listed; the picture follows.</p>
<ul class="list">${att.map(x => `<li><span class="st ${x[0]}">${x[1] === 'clash' ? ecl('clash') : I(x[1])}</span><span class="grow">${x[2]}</span><a class="btn sm" href="${x[3]}">${x[4]}</a></li>`).join('')}</ul></section>`;
}
const baseHome7 = V.home.render;
V.home.render = function (a) {
  let html = baseHome7.call(this, a);
  if (ci7('ageing') && staleId()) html = html.replace('</div><a class="btn sm" href="#/fleet">Open fleet</a></div>', m => ladder('known', true) + m);
  if (ci7('morning') && !['first', 'loading'].includes(demo())) { const acts = html.indexOf('<div class="acts">'), end = acts < 0 ? -1 : html.indexOf('</div></div>', acts); if (end > 0) html = html.slice(0, end + 12) + morning() + html.slice(end + 12); }
  return html;
};

/* ================= the panels on the Component ideas page, after the three from v06 ================= */
function panels7() {
  const sw = (k, label) => `<label class="check"><input type="checkbox" data-i="ciSet" data-v="${k}" data-k="ci${k}" ${S.ci[k] ? 'checked' : ''}><span>${label}</span></label>`;
  const pan = (k, title, job, body, weak, label) => `<section class="panel" data-ci="${k}"><div class="ph"><h2 class="row wrap tight">${title}${NEW7}</h2><span class="note">Job: ${job}</span></div>${body}<p class="xs muted">Where it is weak: ${weak}</p>${sw(k, label)}</section>`;
  const live = RUNS.filter(r => r.status === 'running'), r38 = runInfo('r2038'), ck = sched('checkout'), rc = sched('rc');
  const ckP = Object.assign(planOf(ck), { name: ck.name }), ckR = evaluate(ckP, true);
  const nine = { kind: 'infra', msg: FAIL.s33.msg, tests: SCEN.slice(30, 39).map(s => Object.assign({}, s, { status: 'broken' })) };
  const sample = ['a12', 'a07', 'a19', 'i08'].map(dev).filter(Boolean);
  return `<div class="sec"><h2>Thirteen more, new in v07</h2></div>
${pan('hall', 'Hall arrow', 'is the free count about to change?', `<p>A lift hall answers one question with a number, an arrow and one line. The big number gets the same: rising, falling or holding over the next 30 minutes, and the next change by name.</p><div class="lit" data-surface="alt"><div class="big num" style="font-size:var(--t-3xl)">${freeCount()}<small>of ${DEVICES.length} devices free</small></div>${hall()}</div>`, 'run lengths are estimates; when several changes come within minutes only the first is named.', 'Use it beside every home picture (then open <a href="#/home">the home page</a>)')}
${pan('freebar', 'Free-time bar', 'how long each device stays free today', `<p>A bar from now to midnight: solid while the device is free, hatched where a booking takes it, hollow while its present run usually still goes. In the table every bar shares one axis, so the longest gap is the longest bar.</p><ul class="col">${sample.map(d => `<li class="col tight"><span class="strong">${esc(d.name)}</span>${freeBar(d)}</li>`).join('')}</ul>`, 'a schedule every 30 minutes makes a comb of notches; a busy device\'s end is an estimate; on a silent host no bar is drawn.', 'Use it on device cards and the devices table (then open <a href="#/devices">Devices</a>)')}
${pan('frameage', 'Frame age line', 'is the picture I see happening now?', `<p>Under the picture, never over it: a sign and a word from the age of the last frame. 1 s and 10 s are the steps between live, behind and frozen. The device's clock stands beside yours.</p><ul class="col">${[['live', 'Live', 'The last frame is 0.2 s old.'], ['behind', 'Behind 2 s', 'Frames arrive 2.4 s late.'], ['frozen', 'Frozen for 14 s', 'Connected, but no new frame for 14 s.'], ['lost', `Lost at ${hm(NOW)}`, 'The stream dropped.'], ['wait', 'Connecting', 'No frame has arrived yet.']].map(([k, w, why]) => `<li class="fage ${k}">${sign7(FAGE[k][0], FAGE[k][1], w)}<span class="xs">${why}</span></li>`).join('')}</ul><p class="xs muted">Frame ages are invented: the mock has no stream.</p>`, 'a device resting on a still screen looks frozen unless the capture sends its own heartbeat.', 'Use it on the device page, under the screen (then open <a href="#/device/a07">a device</a>; Show state gains behind and frozen)')}
${pan('pace', 'Pace band', 'is this run slow, or stuck?', `<p>Time across, tests done up. The band is where earlier runs of the same suite stood at each minute; this run's line climbs through it. Below the band it says "slower than usual".</p><div class="auto">${live.map(r => `<div class="col tight"><span class="strong">${esc(r.name)}</span>${paceBand(r)}</div>`).join('')}</div><p class="xs muted">The earlier runs are invented: the sample lab keeps one record per run.</p>`, 'it needs three or more earlier runs on comparable devices; with fewer it says so.', 'Use it on the live run page and live run cards (then open <a href="#/run/r2041">a live run</a>)')}
${pan('reasons', 'Reason rows', 'whose problem is it, and how many problems?', `<p>Failures by reason, not by test: the kind, the message's first line, a dot per test that hit it. One row of nine dots and nine rows of one dot are different shapes. Only failed tests count against the pass rate.</p><h3>${esc(r38.name)} · ${r38.id}</h3>${reasonRows(reasonGroups(scenFor(r38)))}<h3>Invented: one cause, nine tests</h3>${reasonRows([nine])}`, 'a vague message merges strangers; an id inside a message splits one cause into many.', 'Use it on the run page of a run that did not pass (then open <a href="#/run/r2038">r2038</a>)')}
${pan('replay', 'Replay dots', 'would these two runs have met?', `<p>Twenty dots for the earlier run's last twenty runs, filled where that run would still have been going when the later one starts. A count anyone can weigh, such as "would have met on 3 of 20".</p>${replayHtml(verdictPair(ckP, ckR))}<p class="xs muted">${esc(ck.name)} at ${ck.times[0]} against ${esc(rc.name)}. The twenty past lengths are invented from each schedule's usual and slow-day length.</p>`, 'it replays the past; a suite that just grew runs longer than its history.', 'Use it on the schedule verdict and, in the real-shape lab, on each pair on a schedule\'s page (then open <a href="#/assistant/checkout">the assistant</a>)')}
${pan('silence', 'Silence ruler', 'can I rely on each host right now?', `<p>The last hour as one thin ruled line. Arriving heartbeats draw nothing; each silence is a block as long as it lasted, with its length; one still going is open at its end.</p><ul class="col">${HOSTS.map(h => `<li class="col tight"><span class="strong">${h.name}</span>${ruler(h, 0)}</li>`).join('')}</ul>`, 'gaps under a minute vanish at phone width; a host that answers slowly but steadily draws nothing.', 'Use it on the fleet page (then open <a href="#/fleet">Fleet</a>)')}
${pan('shelves', 'Build shelves', 'which file is on which device?', `<p>A shelf per build, newest on top, the target build marked. Each device is a chip on the shelf of the build it runs; a device on a silent host is an outline marked "last known".</p>${shelves('Android')}<p class="xs muted">The target build is invented: the product does not declare one yet.</p>`, 'a long tail of old builds needs folding; sixty-four chips become counts per shelf.', 'Use it on a build\'s page (then open <a href="#/build/412-Android">build 412</a>)')}
${pan('noise', 'Noise band', 'is a drop in the pass rate real?', `<p>A thin day needs a bigger drop before it means anything. The band carries the rate, the number of runs and the noise in one mark; a day outside it changes shape and says so.</p>${noiseBand()}<p class="xs muted">Thirty days of invented results.</p>`, 'it needs twelve or more days; one bad build failing many runs on a day still looks like a dip.', 'Use it on the analytics page (then open <a href="#/analytics">Analytics</a>)')}
${pan('episodes', 'Episode lines', 'what happened, without the noise?', `<p>Events that repeat fold into one line with a count, a span and a state. Open episodes stay on top.</p>${episodeList(episodes().slice(0, 4))}<p class="xs muted">The events are invented, from the lab's own state.</p>`, 'bad pairing merges two faults into one line.', 'Use it on the activity page (then open <a href="#/activity">Activity</a>)')}
${pan('crumbs', 'Sideways crumbs', 'reach the next device, run or schedule without going back', `<p>The last breadcrumb opens its siblings, each with its sign, and typing filters them. Previous and next sit beside it with "3 of 12", so a list can be walked from the page.</p><p class="crumbdemo xs"><span class="muted">Devices</span> › <span class="strong">${esc(DEVICES[1].name)} ▾</span> <span class="muted">‹ 2 of ${DEVICES.length} ›</span></p>`, 'a deep link has no list behind it, so it falls back to the whole list; thousands of runs need a search, not a menu.', 'Use it in the breadcrumb of device, run and schedule pages (then open <a href="#/device/a12">a device</a>)')}
${pan('ageing', 'Ageing ladder', 'how much do we know about a host that went quiet?', `<p>A host that stops reporting ages in three worded steps. Only the first may still count its devices as free.</p>${ladder('known')}`, 'a host that flaps between steps is shown at its worst step for the hour.', 'Use it on the fleet page and the notice on every home (then open <a href="#/fleet">Fleet</a>; Show state gains late and lost)')}
${pan('morning', 'Morning answer', 'on a phone: is the lab fine, does anything need me?', `<p>On a phone the home opens with one sentence and only the exceptions, each with its one action. The picture follows.</p><div class="morningdemo">${morning().replace('<section class="morning" aria-labelledby="mornH"><h2 id="mornH">This morning</h2>', '<div>').replace(/<\/section>$/, '</div>')}</div>`, 'twenty exceptions are a list again; on a wide screen it is not used, because the picture is the answer there.', 'Use it on the home page at phone width (then open <a href="#/home">the home page</a> on a phone)')}`;
}
const baseIdeas7 = V.ideas.render;
V.ideas.render = function (a) { return baseIdeas7.call(this, a) + panels7(); };
