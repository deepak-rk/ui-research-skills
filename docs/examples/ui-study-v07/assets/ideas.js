/* ideas.js: three component ideas that are too small to be a whole world: the launch arc, the loom and the ripples.
   Each is shown on its own page with real data, and each has a switch that puts it to work inside the app. */
'use strict';
{ const on = (new URLSearchParams(location.search).get('ci') || '').split('-'); S.ci = { arc: on.includes('arc'), loom: on.includes('loom'), ripples: on.includes('ripples') }; }

/* ---------- 1. launch arc: one run's four stages as a climb ---------- */
/* The stage names stand in a row under the ground line, each under its own point on the climb, so they can never run into each other. */
function launchArc(r) {
  const at = STAGES.indexOf(r.stage), N = STAGES.length - 1, T = N === 4 ? [0.1, 0.36, 0.64, 0.93] : Array.from({ length: N }, (_, i) => 0.07 + i * 0.86 / (N - 1)), q = t => [14 + 2 * (1 - t) * t * 30 + t * t * 196, 60 - 2 * (1 - t) * t * 58 - t * t * 46];
  const frac = r.status === 'queued' ? 0 : r.stage === 'executing' ? (r.total ? r.done / r.total : 0) : 0.5;
  const t = r.status === 'queued' ? 0 : at >= N ? T[N - 1] : T[at - 1] + (T[Math.min(N - 1, at)] - T[at - 1]) * frac, [dx, dy] = q(t);
  return `<svg class="larc" viewBox="0 0 224 ${REAL ? 102 : 86}" role="img" aria-label="Stages: ${STAGES.slice(1).map((s, i) => stageName(s) + (i + 1 < at ? ', done' : i + 1 === at ? ', in progress' : ', not started')).join('; ')}">
<path class="ground" d="M2 66H222"/><rect class="pad" x="6" y="59" width="16" height="7"/>
<path class="way" pathLength="100" d="M14 60Q44 2 210 14"/><path class="flown" pathLength="100" stroke-dasharray="${(t * 100).toFixed(1)} 100" d="M14 60Q44 2 210 14"/>
${STAGES.slice(1).map((s, i) => { const [x, y] = q(T[i]), k = i + 1 < at ? 'done' : i + 1 === at ? 'cur' : ''; return `${i ? `<path class="drop" d="M${x.toFixed(1)} ${(y + 6).toFixed(1)}V66"/>` : ''}<circle class="stg ${k}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/><text class="${k}" x="${x.toFixed(1)}" y="${REAL && i % 2 ? 95 : 79}" text-anchor="middle">${REAL ? STAGE_SHORT[s] + (s === 'executing' && r.stage === 'executing' ? ' ' + r.done + '/' + r.total : '') : s === 'pulling build' ? 'pull' : s === 'installing' ? 'install' : s === 'executing' ? `run${r.stage === 'executing' ? ' ' + r.done + '/' + r.total : ''}` : 'report'}</text>`; }).join('')}
${r.status === 'queued' ? '' : `<circle class="craft" cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="5.5"/>`}</svg>`;
}
const baseStageLine = stageLine;
stageLine = r => S.ci.arc ? launchArc(r) : baseStageLine(r);

/* ---------- 2. loom: a schedule's history as cloth. A thread per device, a pass of the shuttle per fire ---------- */
/* The thing the loom is for: a device that keeps failing is a column of knots on its own thread. badDev() in core.js says which
   device did not pass at each fire; the schedule page's own records use the same answer. */
function loomSay(s) {
  const f = s.last, miss = f.filter(o => o === 's').length, by = {};
  f.forEach((o, j) => { if (o === 'f' || o === 'b') { const id = s.devs[badDev(s, j)]; (by[id] = by[id] || { f: 0, b: 0 })[o]++; } });
  const ids = Object.keys(by).sort((x, y) => by[y].f + by[y].b - by[x].f - by[x].b), rest = s.devs.length - ids.length;
  const one = id => `${dev(id).name} ${by[id].f ? 'failed in ' + by[id].f : ''}${by[id].f && by[id].b ? ' and ' : ''}${by[id].b ? 'could not run in ' + by[id].b : ''}`;
  return `${ids.length ? `Of the last ${f.length} fires: ${ids.map(one).join('; ')}${rest ? `. The other ${rest === 1 ? 'device' : rest + ' devices'} passed every time` : ''}` : `Every device passed${miss ? ' whenever it ran' : ''} in the last ${f.length} fires`}${miss ? `. ${miss === 1 ? 'One fire' : miss + ' fires'} never ran` : ''}.`;
}
function loom(s) {
  const fires = s.last, n = s.devs.length, W = 70 + n * 44, H = 30 + fires.length * 20; let g = '', t = '';
  s.devs.forEach((id, i) => { const x = 64 + i * 44; g += `<path class="warp" d="M${x} 20V${H - 4}"/>`; t += `<text x="${x}" y="12" text-anchor="middle">${id.toUpperCase()}</text>`; });
  fires.forEach((o, j) => { const y = 32 + j * 20, missed = o === 's';
    g += `<path class="weft${missed ? ' gap' : ''}" d="M44 ${y}${s.devs.map((_, i) => `q11 ${(i + j) % 2 ? 6 : -6} 22 0t22 0`).join('')}"/>`;
    t += `<text x="38" y="${y + 4}" text-anchor="end">${fires.length - j === 1 ? 'latest' : (fires.length - j - 1) + ' ago'}</text>`;
    if (!missed) s.devs.forEach((id, i) => { const x = 64 + i * 44, bad = o !== 'p' && i === badDev(s, j); g += bad ? (o === 'f' ? `<circle class="knot" cx="${x}" cy="${y}" r="5.5"/>` : `<rect class="snag" x="${x - 5}" y="${y - 5}" width="10" height="10" transform="rotate(45 ${x} ${y})"/>`) : `<path class="stitch" d="M${x} ${y - 4}v8"/>`; }); });
  /* the cloth keeps one size on screen whatever the number of devices; if it is wider than its box, the box scrolls */
  return `<svg class="loom" style="width:${Math.round(W * 1.2)}px;min-width:${W}px" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.name)}, the last ${fires.length} fires on ${n} devices. ${esc(loomSay(s))}">${g}${t}</svg>`;
}
const baseScheduleRender = V.schedule.render;
V.schedule.render = function (a) {
  const html = baseScheduleRender(a), s = sched(a[0]) || SCHEDULES[0];
  if (!S.ci.loom || !s.last.length) return html;
  return html.replace('<div class="split">', `<section class="panel" aria-label="History as cloth"><div class="ph"><h2>The last ${s.last.length} fires, woven</h2><span class="note">A thread per device, a row per fire; a knot is a device that did not pass</span></div><div class="loomrow"><div class="scroll-x">${loom(s)}</div><div class="col tight"><p class="strong">${esc(loomSay(s))}</p><p class="xs muted">The latest fire is the bottom row. A round knot failed; a diamond could not run.</p></div></div></section><div class="split">`);
};

/* ---------- 3. ripples: is the second stone inside the first one's ripples? ---------- */
/* e = the booking that starts first: {a, m, b, name}; l = the one that starts later: {a, name}. Minutes. */
function ripples(e, l, big) {
  const W = big ? 150 : 300, H = big ? 64 : 140, span = Math.max(e.b - e.a, l.a - e.a) * 1.25 + 20, k = (W - (big ? 18 : 40)) / (2 * span), cx = W * (big ? 0.36 : 0.34), cy = H / 2;
  const lx = cx + (l.a - e.a) * k, r1 = (e.m - e.a) * k, r2 = (e.b - e.a) * k, kind = l.a < e.m ? 'clash' : l.a < e.b ? 'tail' : 'clear';
  return `<svg class="${big ? 'eclbig' : 'rip'} ripples" viewBox="0 0 ${W} ${H}" ${big ? 'aria-hidden="true"' : `role="img" aria-label="${esc(e.name)} starts ${hm(e.a)}, is usually done by ${hm(e.m)} and on a slow day by ${hm(e.b)}. ${esc(l.name)} starts ${hm(l.a)}: ${kind === 'clash' ? 'a clash' : kind === 'tail' ? 'a tail risk' : 'clear'}."`}>
<ellipse class="slow" cx="${cx.toFixed(1)}" cy="${cy}" rx="${r2.toFixed(1)}" ry="${(r2 * 0.44).toFixed(1)}"/><ellipse class="usual" cx="${cx.toFixed(1)}" cy="${cy}" rx="${r1.toFixed(1)}" ry="${(r1 * 0.44).toFixed(1)}"/>
<ellipse class="stone" cx="${cx.toFixed(1)}" cy="${cy}" rx="${big ? 5 : 7}" ry="${big ? 3.6 : 5}"/><ellipse class="stone two ${kind}" cx="${lx.toFixed(1)}" cy="${cy}" rx="${big ? 5 : 7}" ry="${big ? 3.6 : 5}"/>
${big ? '' : `<text x="${cx.toFixed(1)}" y="${(cy - r2 * 0.44 - 7).toFixed(1)}" text-anchor="middle">${esc(e.name)} ${hm(e.a)}</text><text class="${kind}" x="${Math.max(66, Math.min(W - 66, lx)).toFixed(1)}" y="${(cy + Math.max(r2 * 0.44, 8) + 15).toFixed(1)}" text-anchor="middle">${esc(l.name)} ${hm(l.a)}</text>`}</svg>`;
}
/* for the verdict banner: the worst pair of the plan being edited */
function ripplesBig(state, res) {
  const w = res.worst;
  if (!w) return ripples({ a: 0, m: res.l50, b: res.l90, name: '' }, { a: res.l90 * 1.6, name: '' }, true);
  return w.oa <= w.a ? ripples({ a: w.oa, m: w.om, b: w.until, name: '' }, { a: w.a, name: '' }, true) : ripples({ a: w.a, m: w.a + res.l50, b: w.a + res.l90, name: '' }, { a: w.oa, name: '' }, true);
}
const baseEclBig0 = eclBig;
eclBig = (state, res) => S.ci.ripples && ['clear', 'tail', 'clash'].includes(state) ? ripplesBig(state, res) : baseEclBig0(state, res);

/* ---------- the page ---------- */
V.ideas = {
  title: 'Component ideas', crumbs: () => [['Component ideas']],
  render() {
    const sw = (k, label) => `<label class="check"><input type="checkbox" data-i="ciSet" data-v="${k}" data-k="ci${k}" ${S.ci[k] ? 'checked' : ''}><span>${label}</span></label>`;
    const rc = sched('rc'), ck = sched('checkout'), nightly = sched('nightly'), tab = sched('tablet');
    const pair = (x, y) => ({ e: { a: toMin(x.times[0]), m: toMin(x.times[0]) + x.p50, b: toMin(x.times[0]) + x.p90, name: x.name }, l: { a: toMin(y.times[0]), name: y.name } });
    const p1 = pair(rc, ck), p2 = { e: { a: toMin('21:45'), m: toMin('21:45') + nightly.p50, b: toMin('21:45') + nightly.p90, name: 'Nightly smoke, moved' }, l: { a: toMin(tab.times[0]), name: tab.name } }, p3 = { e: { a: toMin('06:30'), m: toMin('06:30') + nightly.p50, b: toMin('06:30') + nightly.p90, name: 'Nightly smoke' }, l: { a: toMin('08:20'), name: 'Install check' } };
    return `<div class="head"><div><h1>Component ideas</h1><p class="sub">Three pictures that are too small to carry a whole product, but good for one job each. Each is drawn here from the lab's sample data, and each has a switch to try it inside the app.</p></div></div>
<section class="panel"><div class="ph"><h2>Launch arc</h2><span class="note">Job: the ${REAL ? 'six' : 'four'} stages of one run</span></div>
  <p>${REAL ? 'A run climbs through six stages: pull the code, restore the cache, install the app, check that it starts, run the tests, collect the results.' : 'A run climbs: pull the build, install, run the scenarios, report.'} The large dot is where it is now. It replaces ${REAL ? 'six' : 'four'} words in a row with one shape you can read from across the room.</p>
  <div class="auto" id="ciArcs">${RUNS.map(r => `<div class="col tight"><span class="strong">${esc(r.name)}</span>${launchArc(r)}<span class="xs muted">${r.status === 'queued' ? 'Queued: still on the pad' : cap0(stageName(r.stage))}</span></div>`).join('')}</div>
  <p class="xs muted">Where it is weak: it is one run at a time. A home screen made of these is a list again.</p>
  ${sw('arc', 'Use it on live run cards and the run page (then open <a href="#/live">Live runs</a>)')}</section>
<section class="panel"><div class="ph"><h2>Loom</h2><span class="note">Job: a schedule's history, device by device</span></div>
  <p>The lab weaves the same cloth every night. A thread runs down for each device; each fire is one pass across. A device that did not pass leaves a knot, and a fire that never ran leaves a gap in the cloth. A device that keeps failing shows as knots stacked on one thread.</p>
  <div class="loomrow">${[nightly, ck].map(s => `<div class="col tight"><span class="strong">${esc(s.name)}</span><div class="scroll-x">${loom(s)}</div><span class="xs muted">${esc(loomSay(s))}</span></div>`).join('')}</div>
  <p class="xs muted">Where it is weak: it shows that a device failed, not why. It needs the list beside it.${REAL ? ' In this lab a schedule has one device, so its cloth has a single thread.' : ''}</p>
  ${sw('loom', 'Show it on every schedule\'s page (then open <a href="#/schedule/checkout">Checkout regression</a>)')}</section>
<section class="panel"><div class="ph"><h2>Ripples</h2><span class="note">Job: one clash, exactly as the engine judges it</span></div>
  <p>Drop a stone when a run starts. Its inner ripple reaches as far as the run usually lasts; its outer, dashed ripple as far as a slow day. Now drop the next run's stone. Outside both ripples it is clear. Inside only the outer one it is a tail risk. Inside the inner one it is a clash.</p>
  <div class="auto">${[[p1, 'Friday, on ' + dev('a07').name], [p2, REAL ? 'A run moved to 21:45 on a device that is needed at 22:30' : 'If Nightly smoke moved to 21:45, on iOS 06'], [p3, REAL ? 'Two runs far apart on one device' : 'This morning, on Android 12']].map(([p, cap]) => `<div class="col tight">${ripples(p.e, p.l)}<span class="xs muted">${cap}</span></div>`).join('')}</div>
  <p class="xs muted">Where it is weak: it explains one pair of runs. A week of them is better read from the week strip under the home picture.</p>
  ${sw('ripples', 'Use it on the schedule verdict banner in place of the idea\'s own sign (then open <a href="#/assistant/rc">the assistant</a>)')}</section>`;
  },
  live() { if (!$('#ciArcs :focus')) part('ciArcs', RUNS.map(r => `<div class="col tight"><span class="strong">${esc(r.name)}</span>${launchArc(r)}<span class="xs muted">${r.status === 'queued' ? 'Queued: still on the pad' : cap0(stageName(r.stage))}</span></div>`).join('')); },
};
const cap0 = s => s[0].toUpperCase() + s.slice(1);
A.ciSet = el => { S.ci[el.dataset.v] = el.checked; toast(el.checked ? 'Switched on across the app' : 'Switched off'); };
