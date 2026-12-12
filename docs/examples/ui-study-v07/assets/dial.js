/* dial.js: the Observatory home. The sky chart tells time.
   Each ring is a device (grouped by host, inner to outer), the circle is the day, and the hand is now.
   What happened is drawn solid, what is planned is drawn light, and a clash is marked where it will happen. */
'use strict';
S.dl = { day: 0, rings: 'devices', face: 'now' };   /* face: 'now' = the sky chart, 'day' = the 24-hour dial */
const DRING = HOSTS.flatMap(h => DEVICES.filter(d => d.host === h.id));
const KINDWORD = { passed: 'passed', failed: 'failed', broken: 'could not run', live: 'running now', rest: 'expected to finish', due: 'scheduled' };
const WORD = { clear: 'Clear', tail: 'Tail risk', clash: 'Clash' };
/* One host can stop reporting ("One agent stale" under Show state). Its devices are then drawn as last known, and are not counted as free. */
const STALE_MIN = 14;
const staleId = () => demo() === 'stale' ? 'east' : null;
const staleSay = () => `${host(staleId()).name} has not reported for ${STALE_MIN} min`;
const freeCount = () => DEVICES.filter(d => d.state === 'available' && d.host !== staleId()).length;
const hostHot = h => Math.max(h.cpu, h.ram, h.disk) >= 90;
const hostPeak = h => [[h.ram, 'RAM'], [h.cpu, 'CPU'], [h.disk, 'disk']].sort((x, y) => y[0] - x[0])[0];   /* the worst of the three, as [91, 'RAM'] */

/* what one device did and will do on a day, and where two of its bookings overlap */
function devDay(d, D) {
  const out = [];
  if (D === 0) {
    const g = rng(d.id.charCodeAt(1) * 17 + d.id.charCodeAt(2) * 5);
    [[70, 30], [220, 45], [500, 25]].forEach(([a, len]) => { const use = g() > 0.5, r = g(), nm = ['Search smoke', 'Account regression', 'Install check'][Math.floor(g() * 3)]; if (use && d.state !== 'offline' && d.state !== 'maintenance') out.push({ a, b: a + len, kind: r > 0.88 ? 'failed' : r > 0.82 ? 'broken' : 'passed', name: nm, href: '#/history', rand: 1 }); });
    if (!REAL && sched('nightly').devs.includes(d.id)) out.push({ a: 390, b: 424, kind: 'passed', name: 'Nightly smoke', href: '#/run/r2040' });
    /* the real shape: the fires of this device's own schedules that have already ended today. A made-up earlier run gives way to them. */
    if (REAL) { SCHEDULES.forEach(s => { if (!s.enabled || !s.days.includes(0) || s.dev !== d.id || d.state === 'offline') return; s.times.forEach(t => { const a = toMin(t); if (a + s.p50 <= NOW) out.push({ a, b: a + s.p50, kind: 'passed', name: s.name, href: '#/schedule/' + s.id }); }); });
      for (let i = out.length - 1; i >= 0; i--) if (out[i].rand && out.some(o => !o.rand && o.a < out[i].b + 10 && out[i].a < o.b + 10)) out.splice(i, 1); }
    const run = runOf(d);
    if (run) { const a = NOW - run.elapsed / 60, left = run.stage === 'executing' && run.done ? run.elapsed / run.done * (run.total - run.done) / 60 : 12; out.push({ a, b: NOW, kind: 'live', name: run.name, href: '#/run/' + run.id }, { a: NOW, m: NOW + left, b: NOW + left, kind: 'rest', name: run.name, href: '#/run/' + run.id }); }
  }
  SCHEDULES.forEach(s => { if (!s.enabled || !s.days.includes(D) || !s.devs.includes(d.id)) return; s.times.forEach(t => { const a = toMin(t); if (D === 0 && a <= NOW) return; out.push({ a, m: a + (s.p50 || 30), b: a + (s.p90 || 30), kind: 'due', name: s.name, href: '#/schedule/' + s.id, sid: s.id }); }); });
  const due = out.filter(c => c.kind === 'due' || c.kind === 'rest').sort((x, y) => x.a - y.a), hits = [];
  /* x starts first. A clash: x is usually still running when y starts. A tail risk: only on a slow day. */
  for (let i = 0; i < due.length; i++) for (let j = i + 1; j < due.length; j++) { const x = due[i], y = due[j], near = REAL && !!x.sid && !!y.sid && x.sid !== y.sid && y.a - x.a < RULE_MIN;   /* the hub's rule: two schedules on one device, under 30 minutes apart */
    if (y.a >= x.b && !near) continue; hits.push({ a: y.a, b: y.a >= x.b ? y.a + 1 : Math.min(x.b, y.b), kind: near || x.m > y.a ? 'clash' : 'tail', rule: near, first: x.name, second: y.name, sid: y.sid || x.sid, dev: d.id, D }); }
  return { clips: out, hits };
}
function weekAhead() { return DAYS.map((_, D) => { const hits = DRING.flatMap(d => devDay(d, D).hits); return { D, hits, state: hits.some(h => h.kind === 'clash') ? 'clash' : hits.length ? 'tail' : 'clear' }; }); }

/* ---------- geometry: 0 minutes is the top of the dial, time runs clockwise ---------- */
const DC = 300, BEZ = 246;
const dpt = (r, min) => { const a = (min / 1440 * 360 - 90) * Math.PI / 180; return [DC + r * Math.cos(a), DC + r * Math.sin(a)]; };
const dxy = (r, min) => dpt(r, min).map(v => v.toFixed(1)).join(' ');
const darc = (r, m0, m1) => { m1 = Math.min(m1, 1439.9); return m1 <= m0 ? '' : `M${dxy(r, m0)}A${r} ${r} 0 ${m1 - m0 > 720 ? 1 : 0} 1 ${dxy(r, m1)}`; };
/* Rings are 13 apart while there is room. With more devices they close up, and under 9 apart a ring per device cannot be read:
   the dial then draws a ring per host by itself. (The sketch put that point at about 20 devices; drawn at 440 px it is 17.) */
const ringStep = () => Math.min(13, (BEZ - 14 - 66 - (HOSTS.length - 1) * 8) / Math.max(1, DRING.length - 1));
const dialRoom = () => ringStep() >= 9;
const hostStep = nw => Math.min(nw ? 58 : 56, (BEZ - 38 - 92) / Math.max(1, HOSTS.length - 1));   /* how far apart the rings are when each is a host */
const ringR = i => 66 + i * ringStep() + HOSTS.findIndex(h => h.id === DRING[i].host) * 8;
const minArc = r => 5 * 1440 / (2 * Math.PI * r);          /* minutes that draw as 5 px on a ring of radius r */

/* one device's state now, as a sentence: for a screen reader, a tooltip and the chips under the dial */
function nodeSay(d, stale) { const run = runOf(d); return `${d.name}, ${stale ? 'last known: ' : ''}${ST[d.state][2].toLowerCase()}${run ? `, ${run.name} ${run.stage === 'executing' ? run.done + ' of ' + run.total : stageName(run.stage)}` : d.state === 'available' ? ', free ' + freeLine(d).replace(/<[^>]+>/g, '') : d.state === 'offline' ? ', last seen ' + ago(d.seen) : ''}`; }
function dialNode(d, r, stale) {
  const [x, y] = dpt(r, NOW), run = runOf(d), fx = x.toFixed(1), fy = y.toFixed(1);
  const say = nodeSay(d, stale);
  const glyph = stale ? `<circle class="n-stale" cx="${fx}" cy="${fy}" r="5"/>`
    : d.state === 'available' ? `<circle class="n-free" cx="${fx}" cy="${fy}" r="4.6"/>`
      : d.state === 'inuse' ? `<circle class="n-halo" cx="${fx}" cy="${fy}" r="8.6"/><circle class="n-busy" cx="${fx}" cy="${fy}" r="5.2"/>`
        : d.state === 'offline' ? `<circle class="n-off" cx="${fx}" cy="${fy}" r="5.4"/><path class="n-x" d="M${(x - 2.4).toFixed(1)} ${(y - 2.4).toFixed(1)}l4.8 4.8M${(x + 2.4).toFixed(1)} ${(y - 2.4).toFixed(1)}l-4.8 4.8"/>`
          : `<rect class="n-mnt" x="${(x - 4.4).toFixed(1)}" y="${(y - 4.4).toFixed(1)}" width="8.8" height="8.8" transform="rotate(45 ${fx} ${fy})"/>`;
  return `<a href="#/device/${d.id}" aria-label="${esc(say)}"><title>${esc(say)}</title><circle class="grabc" cx="${fx}" cy="${fy}" r="11"/>${glyph}</a>`;
}
/* a small eclipse on the bezel at the time two bookings meet: visible even when the overlap is a few minutes */
function bezelMark(h, n, P) {
  const r = P.mark, [x, y] = dpt(BEZ + r + 4.4, h.a), d = h.kind === 'clash' ? r * 0.565 : r, hh = d < r ? Math.sqrt(r * r - d * d) : 0;
  const say = `${WORD[h.kind]} at ${hm(h.a)} on ${n > 1 ? n + ' devices' : dev(h.dev).name}: ${h.first} ${h.kind === 'clash' ? 'is usually still running' : 'may still be running on a slow day'} when ${h.second} starts. Open the scheduling assistant.`;
  return `<a href="#/assistant/${h.sid}" aria-label="${esc(say)}"><title>${esc(say)}</title><circle class="grabc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${P.grab.toFixed(1)}"/>${d < r ? `<path class="m-lens" d="M${x.toFixed(1)} ${(y - hh).toFixed(1)}A${r} ${r} 0 0 1 ${x.toFixed(1)} ${(y + hh).toFixed(1)}A${r} ${r} 0 0 1 ${x.toFixed(1)} ${(y - hh).toFixed(1)}Z"/>` : `<circle class="m-touch" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 0.43).toFixed(1)}"/>`}<circle class="m-a" cx="${(x - d).toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/><circle class="m-b ${h.kind}" cx="${(x + d).toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/></a>`;
}
function dialSvg(empty) {
  /* The dial is the size of the sky chart (440 px at most) and is drawn for the width it gets. Under about 420 px twelve rings cannot be told apart,
     so it draws a ring per host, with larger marks. At any size its text is set to land near 10 px on screen. */
  const k = picK(600, 440), nw = k < 0.7, z = Math.max(1, 0.96 / k), fs = fsU(10.5, k, 11), grab = Math.max(11, 12.5 / k), HUB = nw ? 62 : k < 0.9 ? 50 : 40, aw = nw ? z * 0.8 : 1, P = { mark: Math.min(9, 4.6 * Math.max(1, z * 0.9)), grab: Math.max(12, 12.5 / k) };
  const fsh = nw ? Math.min(40, 20 / k) : 30, fl = Math.min(24, fs), hy = 6, ly = 6 + fsh * 0.31 + fl * 1.02;   /* the label's line box starts under the number's */
  const D = S.dl.day, today = D === 0, byHost = (S.dl.rings === 'hosts' || nw || !dialRoom()) && !empty, staleHost = staleId();
  let g = '', top = '';
  if (today) g += `<path class="pastw" d="M${DC} ${DC}L${DC} ${DC - BEZ}A${BEZ} ${BEZ} 0 ${NOW > 720 ? 1 : 0} 1 ${dxy(BEZ, NOW)}Z"/>`;
  g += `<circle class="bezel" cx="${DC}" cy="${DC}" r="${BEZ}"/>`;
  for (let h = 0; h < 24; h++) { g += `<path class="tick${h % 3 ? '' : ' maj'}" d="M${dxy(BEZ, h * 60)}L${dxy(h % 3 ? BEZ - 5 : BEZ - 10, h * 60)}"/>`; if (h % 3 === 0) { const [tx, ty] = dpt(BEZ + 12 + fs, h * 60); g += `<text x="${tx.toFixed(1)}" y="${(ty + fs * 0.36).toFixed(1)}" text-anchor="middle">${pad(h)}</text>`; } }
  const marks = {};
  const hitArc = (r, h, w) => { const key = h.kind + h.a + h.first + h.second; (marks[key] = marks[key] || { h, n: 0 }).n++; return `<path class="arc hit ${h.kind}" ${w ? `style="stroke-width:${w}px"` : ''} d="${darc(r, h.a, Math.max(h.b, h.a + minArc(r)))}"/>`; };
  if (empty) { [66, 118, 170, 222].forEach(r => { g += `<circle class="ring" cx="${DC}" cy="${DC}" r="${r}"/>`; }); }
  else if (!byHost) {
    HOSTS.forEach((h, hi) => { const idx = DRING.map((d, i) => d.host === h.id ? i : -1).filter(i => i >= 0), r0 = ringR(idx[0]) - ringStep() / 2, r1 = ringR(idx[idx.length - 1]) + ringStep() / 2, hot = Math.max(h.cpu, h.ram, h.disk) >= 90; g += `<circle class="band${hot && today ? ' hot' : hi % 2 ? '' : ' alt'}" cx="${DC}" cy="${DC}" r="${((r0 + r1) / 2).toFixed(1)}" style="stroke-width:${(r1 - r0).toFixed(1)}px"/>`; });
    DRING.forEach((d, i) => {
      const r = ringR(i), plan = devDay(d, D);
      g += `<circle class="ring" cx="${DC}" cy="${DC}" r="${r}"/>`;
      plan.clips.forEach(c => { const say = `${c.name} on ${d.name}, ${hm(c.a)} to ${hm(c.b)}, ${KINDWORD[c.kind]}`;
        g += `<a href="${c.href}" aria-label="${esc(say)}"><title>${esc(say)}</title><path class="grab" d="${darc(r, c.a, Math.max(c.b, c.a + minArc(r)))}"/>${c.kind === 'due' ? `<path class="arc due" d="${darc(r, c.a, c.m)}"/><path class="arc duetail" d="${darc(r, c.m, c.b)}"/>` : `<path class="arc ${c.kind}" d="${c.kind === 'live' ? darc(r, Math.min(c.a, c.b - minArc(r) * 1.6), c.b) : darc(r, c.a, c.b)}"/>`}</a>`; });
      plan.hits.forEach(hh => { top += hitArc(r, hh); });
      if (k >= 0.8) top += `<text class="code" x="${DC}" y="${(DC - r + 3.4).toFixed(1)}">${d.id.toUpperCase()}</text>`;
      if (today) top += dialNode(d, r, staleHost === d.host);
    });
  } else {
    HOSTS.forEach((h, hi) => {
      const r = 92 + hi * hostStep(nw), ds = DEVICES.filter(d => d.host === h.id), stale = staleHost === h.id, hot = Math.max(h.cpu, h.ram, h.disk) >= 90, agg = {};
      g += `<circle class="ring${hot ? ' hot' : ''}" cx="${DC}" cy="${DC}" r="${r}"/>`;
      ds.forEach(d => { const plan = devDay(d, D); plan.clips.forEach(c => { const k = [c.kind, c.name, Math.round(c.a), Math.round(c.b)].join('|'); (agg[k] = agg[k] || { c, n: 0 }).n++; }); plan.hits.forEach(hh => { top += hitArc(r, hh, 16 * aw); }); });
      Object.values(agg).forEach(({ c, n }) => { const w = (4 + n * 3) * aw, say = `${c.name} on ${plural(n, 'device')} of ${h.name}, ${hm(c.a)} to ${hm(c.b)}, ${KINDWORD[c.kind]}`;
        g += `<a href="${c.href}" aria-label="${esc(say)}"><title>${esc(say)}</title>${c.kind === 'due' ? `<path class="arc due" style="stroke-width:${Math.max(3, w - 4)}px" d="${darc(r, c.a, c.m)}"/><path class="arc duetail" style="stroke-width:${Math.max(3, w - 4)}px" d="${darc(r, c.m, c.b)}"/>` : `<path class="arc ${c.kind}" style="stroke-width:${c.kind === 'rest' ? 2 * aw : w}px" d="${darc(r, c.a, Math.max(c.b, c.a + (c.kind === 'rest' ? 0 : minArc(r))))}"/>`}</a>`; });
      if (k >= 0.8) top += `<text class="code" x="${DC}" y="${(DC - r + 3.4).toFixed(1)}">${h.name}</text>`;
      if (today && hostStep(nw) >= 2 * grab + 2) { const [x, y] = dpt(r, NOW), free = ds.filter(d => d.state === 'available').length, say = `${h.name}: ${stale ? 'last known, ' : ''}${free} of ${ds.length} devices free`; top += `<a href="#/fleet" aria-label="${say}"><title>${say}</title><circle class="n-count${stale ? ' stale' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${grab.toFixed(1)}"/><text class="n-num" x="${x.toFixed(1)}" y="${(y + (nw ? fs * 0.36 : 4)).toFixed(1)}">${free}</text></a>`; }
    });
  }
  Object.values(marks).forEach(m => { top += bezelMark(m.h, m.n, P); });
  if (today) { const [fx, fy] = dpt(BEZ + 18 + fs * 1.9, NOW); top = `<path class="hand" d="M${dxy(HUB, NOW)}L${dxy(BEZ, NOW)}"/>` + top + (nw ? '' : `<text class="nowt" x="${fx.toFixed(1)}" y="${(fy + 4).toFixed(1)}" text-anchor="middle">${hm(NOW)}</text>`); }
  top += `<circle class="hub" cx="${DC}" cy="${DC}" r="${HUB}"/>` + (empty ? `<text class="hubn" x="${DC}" y="${DC + hy}">0</text><text class="hubl" x="${DC}" y="${(DC + ly).toFixed(1)}">devices</text>` : today ? `<text class="hubn" x="${DC}" y="${DC + hy}">${freeCount()}</text><text class="hubl" x="${DC}" y="${(DC + ly).toFixed(1)}">${nw ? 'free' : 'free now'}</text>` : `<text class="hubn" x="${DC}" y="${DC + hy}">${DAYS[D].slice(0, 3)}</text><text class="hubl" x="${DC}" y="${(DC + ly).toFixed(1)}">planned</text>`);
  return `<svg class="dial" style="--fs:${fs.toFixed(1)}px;--fsc:${Math.min(12.4, Math.max(9.5, 10 / k)).toFixed(1)}px;--fsh:${fsh.toFixed(1)}px;--fl:${fl.toFixed(1)}px" viewBox="0 0 600 600" role="group" aria-label="${empty ? 'An empty dial: no devices yet' : `The lab ${today ? 'today' : 'on ' + DAYS[D]} as a 24-hour dial. Each ring is one ${byHost ? 'host' : 'device'}; arcs are runs at the time they happen${today ? '; the hand is now' : ''}`}">${g}${top}</svg>`;
}
const dialLegend = () => `<div class="legend dlegend" aria-hidden="true">
  <span><svg viewBox="0 0 26 10"><path d="M1 5h24" class="arc passed"/></svg>Ran and passed</span>
  <span><svg viewBox="0 0 26 10"><path d="M1 5h24" class="arc failed"/></svg>Ran and failed</span>
  <span><svg viewBox="0 0 26 10"><path d="M1 5h24" class="arc live"/></svg>Running, up to the hand</span>
  <span><svg viewBox="0 0 26 10"><path d="M1 5h13" class="arc due"/><path d="M14 5h11" class="arc duetail"/></svg>Scheduled: usual length, then its slow-day tail</span>
  <span>${ecl('clash')}Two bookings meet on one ring</span></div>`;

/* the hand, as a list: every device's state now. It is also the full-size way to reach a device, because a node on the hand is smaller than a fingertip. */
function handList() {
  const staleHost = staleId();
  return `<div class="handlist">${HOSTS.map(h => `<div class="row wrap tight"><span class="xs muted hn">${h.name}</span>${DEVICES.filter(d => d.host === h.id).map(d => { const stale = staleHost === h.id, say = nodeSay(d, stale); return `<a class="wdev${stale ? ' stale' : ''}" href="#/device/${d.id}" aria-label="${esc(say)}" title="${esc(say)}"><span class="st ${stale ? '' : ST[d.state][0]}">${I(ST[d.state][1])}</span>${d.id.toUpperCase()}</a>`; }).join('')}</div>`).join('')}</div>`;
}

/* the week under the dial: a forecast you can click. Each day is an eclipse. */
function weekStripHome() {
  const wk = weekAhead(), bad = wk.filter(w => w.state === 'clash'), soft = wk.filter(w => w.state === 'tail');
  const first = (bad[0] || soft[0] || {}).hits, h = first && first.find(x => x.kind === 'clash') || first && first[0];
  const names = l => l.map(w => w.D === 0 ? 'today' : DAYS[w.D].slice(0, 3)).join(' and ');
  return `<div class="weekahead" role="group" aria-label="The week ahead. Pick a day to show it on the dial">${wk.map(w => `<button data-a="dlDay" data-v="${w.D}" aria-pressed="${S.dl.day === w.D}" class="${w.state}"><span class="xs">${w.D === 0 ? 'Today' : DAYS[w.D]}</span>${ecl(w.state)}<span class="xs strong">${WORD[w.state]}</span>${w.hits.length ? `<span class="xs num when">${hm((w.hits.find(x => x.kind === 'clash') || w.hits[0]).a)}</span>` : ''}</button>`).join('')}</div>
<p class="xs" role="status">${bad.length ? `<span class="st bad long">${ecl('clash')}<span>${plural(bad.length, 'day')} with a clash this week (${names(bad)}): ${esc(h.first)} is usually still on ${dev(h.dev).name} when ${esc(h.second)} starts at ${hm(h.a)}.</span></span> <a href="#/assistant/${h.sid}">Fix times</a>` : soft.length ? `<span class="st warn long">${ecl('tail')}<span>No clash this week. ${plural(soft.length, 'day')} with a tail risk (${names(soft)}).</span></span>` : `<span class="st live long">${ecl('clear')}<span>No two bookings meet on any device this week.</span></span>`}</p>`;
}

/* ---------- the lists that say the same thing in words ---------- */
function nextFires() {
  if (REAL) return SCHEDULES.filter(s => s.enabled).map(s => { for (const d of [0, 1]) { if (!s.days.includes(d)) continue; const t = s.times.find(x => d > 0 || toMin(x) > NOW); if (t) return { s, d, t }; } return null; }).filter(Boolean).sort((a, b) => a.d - b.d || toMin(a.t) - toMin(b.t)).slice(0, 5).map(f => Object.assign(f, { v: fireStatus(f.s, f.d, f.t) }));
  const out = []; [0, 1].forEach(d => SCHEDULES.filter(s => s.enabled && s.days.includes(d)).forEach(s => s.times.forEach(t => { if (d > 0 || toMin(t) > NOW) out.push({ s, d, t, v: fireStatus(s, d, t) }); }))); return out.sort((a, b) => a.d - b.d || toMin(a.t) - toMin(b.t)).slice(0, 5); }
const runLine = r => `<li><a class="row grow" href="#/run/${r.id}" style="text-decoration:none">${r.status === 'queued' ? I('clock') : phase(r.done, r.total)}<span class="col tight grow"><span class="strong">${esc(r.name)}</span><span class="xs muted">${dev(r.dev).name} · ${r.status === 'queued' ? esc(r.wait) : stageName(r.stage)}${staleId() === dev(r.dev).host ? ', last known' : ''}</span></span><span class="num nowrap">${r.status === 'queued' ? 'Queued' : `${r.done}/${r.total}`}</span></a></li>`;
function attention() {
  const out = [], sh = staleId();
  if (sh) out.push(['bad', 'alert', `${staleSay()}. Its ${DEVICES.filter(d => d.host === sh).length} devices are shown as last known`, '#/fleet', 'Open fleet']);
  DEVICES.filter(d => d.state === 'offline').forEach(d => out.push(['bad', 'off', `${d.name} has been offline for ${ago(d.seen).replace(' ago', '')}`, '#/device/' + d.id, 'Open device']));
  HOSTS.filter(hostHot).forEach(h => out.push(['bad', 'alert', `${h.name} is at ${hostPeak(h)[0]}% ${hostPeak(h)[1]}${DEVICES.some(d => d.host === h.id && d.state === 'inuse') ? ' with a run in progress' : ''}`, '#/fleet', 'Open fleet']));
  const seen = {}; weekAhead().forEach(w => w.hits.filter(h => h.kind === 'clash').forEach(h => { const k = h.first + h.second + h.dev; (seen[k] = seen[k] || { h, days: [] }).days.push(w.D === 0 ? 'today' : DAYS[w.D].slice(0, 3)); }));
  Object.values(seen).forEach(({ h, days }) => out.push(['bad', 'clash', `${days.join(' and ')}: ${esc(h.first)} is usually still on ${dev(h.dev).name} when ${esc(h.second)} needs it at ${hm(h.a)}`, '#/assistant/' + h.sid, 'Fix times']));
  BUILDS.filter(b => b.sum === 'mismatch').forEach(b => out.push(['bad', 'x', `Build ${b.n} (${b.plat}) failed its checksum and cannot be installed`, '#/builds', 'Open builds']));
  HOSTS.filter(h => h.agent !== HUB.version).forEach(h => out.push(['warn', 'alert', `${h.name} runs agent ${h.agent}; the hub is on ${HUB.version}`, '#/fleet', 'Update']));
  DEVICES.filter(d => d.state === 'maintenance').forEach(d => out.push(['warn', 'wrench', `${d.name} has been in maintenance since Tuesday`, '#/device/' + d.id, 'Open device']));
  return out;
}

/* ---------- the panels beside every home picture: the same words in every idea ---------- */
/* the notice over a home page when a host has gone quiet; `how` says how this idea draws that host's devices */
const staleCallout = how => { const sh = staleId(); return sh ? `<div class="callout warn" role="status">${I('alert')}<div class="grow">${staleSay()}. Its ${DEVICES.filter(d => d.host === sh).length} devices are ${how}: that is their last known state, not what they are doing now. They are not counted as free.</div><a class="btn sm" href="#/fleet">Open fleet</a></div>` : ''; };
function homeLit() {
  const sh = staleId(), live = DEVICES.filter(d => d.host !== sh), gone = DEVICES.filter(d => d.host === sh), n = k => live.filter(d => d.state === k).length;
  const plat = p => { const l = DEVICES.filter(d => d.plat === p), f = l.filter(d => d.state === 'available' && d.host !== sh).length; return { f, n: l.length, word: f / l.length >= 0.6 ? 'Good' : 'Tight' }; }, a = plat('Android'), i = plat('iOS');
  const hot = HOSTS.find(hostHot), nf = nextFires()[0];
  return `<section class="lit" data-surface="alt" aria-label="Conditions"><div class="big num">${n('available')}<small>of ${DEVICES.length} devices free</small></div>
<p class="strong">${a.word} for Android (${a.f} of ${a.n} free). ${i.word} for iOS: ${i.f} of ${i.n} free${hot ? `, and ${hot.name} is at ${hostPeak(hot)[0]}% ${hostPeak(hot)[1]}` : ''}.</p>
<p class="muted">${n('inuse')} in use, ${n('offline')} offline, ${REAL ? n('smoke') + ' being checked' : n('maintenance') + ' in maintenance'}${sh ? `, ${gone.length} not reporting (${gone.filter(d => d.state === 'available').length} of them were free when ${host(sh).name} last reported)` : ''}.${nf ? ` The next scheduled fire is ${esc(nf.s.name)} at ${nf.t} on ${REAL ? esc(dev(nf.s.dev).name) : plural(nf.s.devs.length, 'device')}.` : ''}</p></section>`;
}
function homeAtt() { const att = attention(); return `<section class="panel" aria-labelledby="attH"><div class="ph"><h2 id="attH">Needs attention</h2><span class="note">${att.length} items, worst first</span></div><ul class="list">${att.map(a => `<li><span class="st ${a[0]}">${a[1] === 'clash' ? ecl('clash') : I(a[1])}</span><span class="grow">${a[2]}</span><a class="btn sm" href="${a[3]}">${a[4]}</a></li>`).join('')}</ul></section>`; }
function homeLists() {
  return `<div class="split r">
  <section class="panel" aria-labelledby="nowH"><div class="ph"><h2 id="nowH">Running now</h2><a class="note" href="#/live">All live runs</a></div><ul class="list" id="homeRuns">${RUNS.map(runLine).join('')}</ul></section>
  <section class="panel" aria-labelledby="almH"><div class="ph"><h2 id="almH">Next fires</h2><span class="note">Each is checked against every other schedule</span></div>
    <ul class="list">${nextFires().map(f => `<li><span class="mono strong nowrap">${f.d ? DAYS[f.d].slice(0, 3) + ' ' : ''}${f.t}</span><a class="grow" href="#/schedule/${f.s.id}">${esc(f.s.name)}${REAL && f.s.every ? ` <span class="muted xs" style="font-weight:400">then every ${everyWord(f.s.every)}</span>` : ''}</a>${REAL ? `<span class="muted xs">${esc(dev(f.s.dev).name)}</span>` : `<span class="muted nowrap">${plural(f.s.devs.length, 'device')}</span>`}${st(f.v)}</li>`).join('')}</ul>
    <div class="row"><a class="btn sm" href="#/assistant/nightly">${I('calendar')}Open the scheduling assistant</a></div></section>
</div>`;
}

/* ---------- the sky chart: where every device is right now. This is the home picture of v04, at the size it had there. ---------- */
/* Each ring is a host and each node a device. It is the default face of the home picture; the day dial above is its second face. */
function skyChart(empty) {
  const k = picK(360, 440), fs = fsU(10.5, k, 10), halo = Math.max(17, 12.5 / k), C = 180, n = HOSTS.length, staleHost = staleId();
  const rad = i => n > 1 ? 64 + i * 88 / (n - 1) : 108;
  const parts = empty ? [64, 108, 152].map(r => `<circle class="ring" cx="${C}" cy="${C}" r="${r}"/>`).join('') : HOSTS.map((h, hi) => {
    const r = rad(hi), ds = DEVICES.filter(d => d.host === h.id), hot = Math.max(h.cpu, h.ram, h.disk) >= 90, stale = staleHost === h.id, gap = ds.length > 6 ? 50 : 0;   /* a ring with many devices leaves the top free for the host's name */
    const nodes = ds.map((d, i) => {
      const ang = (-90 + gap / 2 + (360 - gap) / ds.length * (i + 0.5)) * Math.PI / 180, x = +(C + r * Math.cos(ang)).toFixed(1), y = +(C + r * Math.sin(ang)).toFixed(1), run = runOf(d), say = nodeSay(d, stale);
      let g;
      if (stale) g = `<circle class="d-stale" cx="${x}" cy="${y}" r="7"/>`;
      else if (d.state === 'available') g = `<circle class="d-free" cx="${x}" cy="${y}" r="7"/>`;
      else if (d.state === 'inuse') { const c = 2 * Math.PI * 11, f = run && run.total ? run.done / run.total : 0; g = `<circle class="d-busy" cx="${x}" cy="${y}" r="6"/><circle class="d-arc" cx="${x}" cy="${y}" r="11" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>`; }
      else if (d.state === 'offline') g = `<circle class="d-off" cx="${x}" cy="${y}" r="8"/><path class="d-off" d="M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6" stroke-dasharray="none"/>`;
      else g = `<rect class="d-mnt" x="${x - 6}" y="${y - 6}" width="12" height="12" transform="rotate(45 ${x} ${y})"/>`;
      return `<a href="#/device/${d.id}" aria-label="${esc(say)}, ${h.name}"><title>${esc(say)}</title><circle class="halo" cx="${x}" cy="${y}" r="${halo.toFixed(1)}"/>${g}<text x="${x}" y="${(y + 17 + fs).toFixed(1)}" text-anchor="middle">${d.id.toUpperCase()}</text></a>`;
    }).join('');
    return `<circle class="ring${hot ? ' hot' : ''}" cx="${C}" cy="${C}" r="${r}"/><text x="${C}" y="${C - r - 6}" text-anchor="middle">${h.name}${hot ? ' · RAM ' + h.ram + '%' : ''}${stale ? ' · not reporting' : ''}</text>${nodes}`;
  }).join('');
  return `<svg class="sky" style="--fs:${fs.toFixed(1)}px" viewBox="0 0 360 372" role="group" aria-label="${empty ? 'An empty sky chart: no devices yet' : 'Sky chart: every device on its host\'s ring'}">${parts}<circle class="hub" cx="${C}" cy="${C}" r="${Math.max(30, 20 + fs).toFixed(1)}"/><text class="hubn" x="${C}" y="${C + (empty ? 9 : 3)}">${empty ? 0 : freeCount()}</text>${empty ? '' : `<text class="hubl" x="${C}" y="${(C + 11.1 + fs * 1.02).toFixed(1)}">free</text>`}</svg>`;
}
const skyLegend = () => `<div class="legend" aria-hidden="true">
  <span><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="var(--ink)"/></svg>Available</span>
  <span><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="3" fill="none" stroke="var(--accent)" stroke-width="1.5"/><path d="M7 1a6 6 0 0 1 6 6" fill="none" stroke="var(--accent)" stroke-width="2"/></svg>In use, arc is run progress</span>
  <span><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="var(--danger)" stroke-width="1.5" stroke-dasharray="2 2"/></svg>Offline</span>
  <span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="3" width="8" height="8" transform="rotate(45 7 7)" fill="none" stroke="var(--warning)" stroke-width="1.5"/></svg>Maintenance</span>${demo() === 'stale' ? `
  <span><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="2 2"/></svg>Last known: host not reporting</span>` : ''}
  <span>Each ring is one host</span></div>`;

V.home = {
  title: 'Observatory', pic: '#dialBox', picFr: 7 / 12, demo: [['stale', 'One agent stale'], ['first', 'First run (no devices yet)'], ['loading', 'Loading'], ['error', 'Hub not answering']],
  render() {
    const D = S.dl.day, face = S.dl.face;
    const head = `<div class="head"><div><h1>Observatory</h1><p class="sub">Thursday 3 December, ${hm(NOW)} UTC</p></div><div class="acts"><a class="btn" href="#/schedules">${I('calendar')}Schedules</a><a class="btn primary" href="#/runner">${I('play')}New run</a></div></div>`;
    if (demo() === 'first') return head + `<div class="split"><section class="panel dialp" aria-label="The sky chart, empty"><div id="dialBox">${skyChart(true)}</div></section><div class="empty">${I('orbit')}<h2>The sky is empty</h2><p>Each device appears on its host's ring as soon as the host reports it. Start the agent on a machine that has a phone or an emulator attached.</p><pre class="code">npx mobile-hub-agent --hub http://localhost:4000</pre><div class="row wrap"><button class="btn primary" data-a="copy" data-v="npx mobile-hub-agent --hub http://localhost:4000" data-what="Command">${I('copy')}Copy the command</button><a class="btn" href="#/fleet">How hosts connect</a></div></div></div>`;
    if (demo() === 'loading') return head + `<div class="split">${skelRows(8)}<div class="col">${skelRows(3)}${skelRows(5)}</div></div>`;
    const seg = (v, l) => `<button data-a="dlRings" data-v="${v}" aria-pressed="${S.dl.rings === v}">${l}</button>`, fseg = (v, l) => `<button data-a="dlFace" data-v="${v}" aria-pressed="${face === v}">${l}</button>`, day = face === 'day', tight = picK(600, 440) < 0.7;
    return head + (demo() === 'error' ? stateErr('the fleet') : '') + staleCallout('drawn hollow') + `
<div class="split">
  <section class="panel dialp" aria-labelledby="dialH"><div class="ph"><h2 id="dialH">${!day ? 'The lab right now' : D === 0 ? 'The lab today' : 'The lab on ' + DAYS[D]}</h2><span class="note">${DEVICES.length} devices on ${HOSTS.length} hosts${day ? `; rings run inner to outer: ${HOSTS.map(h => h.name).join(', ')}` : ''}</span></div>
    <div class="toolbar"><div class="seg" role="group" aria-label="Show the lab">${fseg('now', 'Right now')}${fseg('day', 'The day as a dial')}</div>${day && !tight && dialRoom() ? `<div class="seg" role="group" aria-label="One ring per">${seg('devices', 'A ring per device')}${seg('hosts', 'A ring per host')}</div>` : ''}${day && D !== 0 ? `<button class="btn sm" data-a="dlDay" data-v="0">Back to today</button>` : ''}</div>
    ${day ? `<p class="xs muted">${D === 0 ? 'The circle is today, midnight at the top. The shaded part has passed and the hand is now.' : 'The circle is the day, midnight at the top. Planned runs only.'}</p>` : ''}
    <div id="dialBox">${day ? dialSvg() : skyChart()}</div>
    ${day ? dialLegend() + (D === 0 ? `<div class="col tight"><h3>On the hand now</h3><div id="handBox">${handList()}</div></div>` : '') : skyLegend()}
    <div id="weekBox" class="col">${weekStripHome()}</div></section>
  <div class="col loose">${homeLit()}${homeAtt()}</div>
</div>
${homeLists()}`;
  },
  live() { if (demo() !== 'default' && demo() !== 'stale') return; if (!$('#dialBox :focus')) part('dialBox', S.dl.face === 'day' ? dialSvg() : skyChart()); if (!$('#handBox :focus')) part('handBox', handList()); part('homeRuns', RUNS.map(runLine).join('')); },
};
/* picking another day turns the picture to the dial, because the sky chart only knows "now" */
A.dlDay = el => { S.dl.day = +el.dataset.v; if (S.dl.day) S.dl.face = 'day'; redraw(); };
A.dlFace = el => { S.dl.face = el.dataset.v; if (S.dl.face === 'now') S.dl.day = 0; redraw(); };
A.dlRings = el => { S.dl.rings = el.dataset.v; redraw(); };
