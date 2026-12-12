/* views-c.js: Schedules, Scheduling assistant (with the clash engine), Analytics, Status board, Activity, States */
'use strict';

/* ================= clash engine =================
   A fire books each picked device for [start, start + p90). It clashes when that interval
   overlaps another booking on the same device. Back-to-back is not a clash. If it only
   overlaps past p50 (a usual day would be fine) it is a tail risk, when that state is on. */
const SKEY = (() => { const used = {}, m = {}; SCHEDULES.forEach(s => { let k = s.name[0].toUpperCase(); if (used[k]) k = s.name.slice(0, 2); used[k] = 1; m[s.name] = k; }); return m; })();
function otherBookings(exId) {
  const out = [];
  SCHEDULES.forEach(s => { if (s.id === exId || !s.enabled) return; s.days.forEach(d => s.times.forEach(t => s.devs.forEach(id => { const a = d * 1440 + toMin(t); out.push({ dev: id, a, m: a + (s.p50 || 30), b: a + (s.p90 || 30), name: s.name, kind: 'other' }); }))); });
  RUNS.forEach(r => { if (r.status !== 'running') return; const rem = r.stage === 'executing' && r.done ? r.elapsed / r.done * (r.total - r.done) / 60 : 12; out.push({ dev: r.dev, a: NOW - r.elapsed / 60, m: NOW + rem * 1.5 + 2, b: NOW + rem * 1.5 + 2, name: r.name + ', running now', kind: 'run' }); });
  return out;
}
const planOf = s => ({ id: s.id, times: s.times.slice(), devs: s.devs.slice(), days: s.days.slice(), p50: s.p50, p90: s.p90, measured: s.runs >= 5, every: s.every || 0 });
function evaluate(P, tailOn) {
  const bks = otherBookings(P.id), l90 = P.measured ? P.p90 : 30, l50 = P.measured ? P.p50 : 30, hits = [], fires = [];
  const unknown = P.devs.filter(id => ['offline', 'maintenance'].includes(dev(id).state)), known = P.devs.filter(id => !unknown.includes(id));
  P.days.forEach(d => P.times.forEach(t => {
    const a = d * 1440 + toMin(t), past = a < NOW; fires.push({ d, t, a, past }); if (past) return;
    known.forEach(id => bks.forEach(b => { if (b.dev !== id) return;
      /* the hub's own rule (real shape): two schedules on one device may not fire under 30 minutes apart, whether or not their runs would meet */
      const near = REAL && b.kind === 'other' && Math.abs(a - b.a) < RULE_MIN;
      if (!(a < b.b && b.a < a + l90)) { if (near) hits.push({ dev: id, d, t, a, x0: Math.min(a, b.a), x1: Math.max(a, b.a), kind: 'clash', rule: true, other: b.name, oa: b.a, om: b.m, until: b.b }); return; }
      const hard = b.a <= a ? b.m > a : a + l50 > b.a; hits.push({ dev: id, d, t, a, x0: Math.max(a, b.a), x1: Math.min(a + l90, b.b), kind: hard || near || !tailOn ? 'clash' : 'tail', rule: near, other: b.name, oa: b.a, om: b.m, until: b.b }); }));
  }));
  const due = fires.filter(f => !f.past).sort((x, y) => x.a - y.a);
  for (let i = 0; i < due.length; i++) for (let j = i + 1; j < due.length; j++) { const e = due[i], l = due[j]; if (l.a >= e.a + l90) break; const own = l.a < e.a + l50 || !tailOn ? 'clash' : 'tail'; known.forEach(id => hits.push({ dev: id, d: l.d, t: l.t, a: l.a, x0: l.a, x1: Math.min(l.a + l90, e.a + l90), kind: own, other: `its own ${e.t} fire`, self: true, oa: e.a, om: e.a + l50, until: e.a + l90 })); }
  const hard = hits.filter(h => h.kind === 'clash'), soft = hits.filter(h => h.kind === 'tail'), use = hard.length ? hard : soft;
  const worst = use.slice().sort((x, y) => (y.x1 - y.x0) - (x.x1 - x.x0) || x.a - y.a)[0];
  const state = !P.devs.length ? 'none' : hard.length ? 'clash' : soft.length ? 'tail' : !P.measured ? 'unmeasured' : 'clear';
  return { state, hits, fires, unknown, known, worst, l50, l90, devs: new Set(use.map(h => h.dev)), days: new Set(use.map(h => h.d)), dayState: d => hard.some(h => h.d === d) ? 'clash' : soft.some(h => h.d === d) ? 'tail' : 'clear' };
}
function fireStatus(s, d, t) { const r = evaluate(planOf(s), true), h = r.hits.filter(x => x.d === d && x.t === t); return h.some(x => x.kind === 'clash') ? 'clash' : h.length ? 'tail' : 'clear'; }
function suggestions(P, res, tailOn) {
  const out = [], bad = P.every ? [] : [...new Set(res.hits.map(h => h.t))];   /* a schedule that fires every N minutes has no single time to move */
  bad.forEach(t => [-1, 1].forEach(dir => { for (let k = 5; k <= 240; k += 5) { const m = toMin(t) + dir * k; if (m < 0 || m > 1435) break; const Q = Object.assign({}, P, { times: P.times.map(x => x === t ? hm(m) : x) }); if (!evaluate(Q, tailOn).hits.some(h => h.t === hm(m))) { out.push({ kind: 'move', from: t, to: hm(m), by: k, dir }); break; } } }));
  [...res.devs].forEach(id => { const d = dev(id), alt = DEVICES.find(x => x.plat === d.plat && x.state === 'available' && !P.devs.includes(x.id) && !evaluate(Object.assign({}, P, { devs: [x.id] }), tailOn).hits.length); if (alt) out.push({ kind: 'swap', from: id, to: alt.id }); });
  return out.sort((a, b) => (a.by || 999) - (b.by || 999)).slice(0, 4);
}
/* the big eclipse on the verdict banner: the further the discs overlap, the longer the clash */
function eclBig(state, res) {
  const r = 22, w = res.worst, ratio = state === 'clash' && w ? Math.max(0.15, Math.min(1, (w.x1 - w.x0) / res.l90)) : 0;
  const d = state === 'clash' ? r * (1 - ratio * 0.8) - 2 : state === 'tail' ? r : state === 'clear' ? r + 9 : null;   /* half the distance between the two centres */
  if (d == null) return `<svg class="eclbig" viewBox="0 0 110 52" aria-hidden="true"><circle class="a dash" cx="55" cy="26" r="${r}"/></svg>`;
  const h = d < r ? Math.sqrt(r * r - d * d) : 0;
  return `<svg class="eclbig" viewBox="0 0 110 52" aria-hidden="true">${d < r ? `<path class="lens" d="M55 ${(26 - h).toFixed(1)}A${r} ${r} 0 0 1 55 ${(26 + h).toFixed(1)}A${r} ${r} 0 0 1 55 ${(26 - h).toFixed(1)}Z"/>` : ''}<circle class="a" cx="${(55 - d).toFixed(1)}" cy="26" r="${r}"/><circle class="b" cx="${(55 + d).toFixed(1)}" cy="26" r="${r}"/>${state === 'tail' ? '<circle class="touch" cx="55" cy="26" r="4.5"/>' : ''}</svg>`;
}
const weekStrip = (P, res) => `<div class="week" role="img" aria-label="The week: ${DAYS.map((d, i) => d + ' ' + (P.days.includes(i) ? { clear: 'clear', clash: 'clash', tail: 'tail risk' }[res.dayState(i)] : 'no fire')).join(', ')}">${DAYS.map((d, i) => `<span${P.days.includes(i) ? '' : ' class="none"'}>${ecl(P.days.includes(i) ? res.dayState(i) : 'none')}${d.slice(0, 2)}</span>`).join('')}</div>`;
/* the words of the verdict in the real shape. A schedule has one device, so the count is days with a problem out of days it fires. */
function verdictReal(P, res, D, dd, w, clearTxt, times) {
  const dname = P.devs.length ? dev(P.devs[0]).name : 'the device', rw = res.hits.find(h => h.rule && h.kind === 'clash'), when = P.every ? 'Every ' + everyWord(P.every) : 'At ' + times;
  return {
    clear: ['clear', `0<small>/${D}</small>`, 'check', `Clear on all ${plural(D, 'day')} it fires`, `${when}: nothing else needs ${dname} then, even on a slow day (${res.l90} min).`],
    clash: ['clash', `${dd}<small>/${D}</small>`, 'alert', rw ? `The hub will refuse this: under ${RULE_MIN} min from another schedule` : `Clashes on ${dd} of ${plural(D, 'day')}`, rw ? `${DAYS[rw.d]} at ${rw.t} is ${Math.round(Math.abs(rw.a - rw.oa))} min ${rw.a >= rw.oa ? 'after' : 'before'} ${rw.other} fires on ${dname}. Two schedules on one device must fire at least ${RULE_MIN} min apart. ${clearTxt}` : w ? `Worst: ${DAYS[w.d]} at ${w.t}. ${dname} is ${w.oa <= w.a ? 'still busy with' : 'needed by'} ${w.other}${w.oa <= w.a ? ' until ' + hm(w.until) : ' at ' + hm(w.oa)}, an overlap of ${Math.round(w.x1 - w.x0)} min. ${clearTxt}` : ''],
    tail: ['tail', `${dd}<small>/${D}</small>`, 'half', `Starts clean, but ${dname} may still be busy on ${dd} of ${plural(D, 'day')}`, w ? (w.self ? `Fine on a usual day (${res.l50} min). On a slow day (${res.l90} min) ${w.other} may still be running at ${w.t}. ${clearTxt}` : `Fine on a usual day (${res.l50} min). On a slow day (${res.l90} min) it runs ${Math.round(w.x1 - w.x0)} min into ${w.other} at ${hm(w.oa)}. ${clearTxt}`) : ''],
    unmeasured: ['', `–<small>/${D}</small>`, 'info', 'Not measured yet: checked with a 30 min estimate', 'No clash was found with that estimate. The check firms up after 5 finished runs.'],
    checking: ['dim', `<span class="skel" style="width:3rem;height:3rem;display:block"></span>`, 'half', 'Checking 7 days…', `Comparing with every other schedule on ${dname}.`],
    cantcheck: ['', `?<small>/${D}</small>`, 'alert', "Couldn't check for clashes", 'The list of other schedules did not load. Saving is still checked by the hub.'],
    none: ['', `0<small>/0</small>`, 'info', 'Pick a device', 'The check needs to know which device this schedule uses.'],
  };
}
function verdictHtml(P, res, forced) {
  const n = P.devs.length, D = P.days.length, state = forced || res.state, k = res.devs.size, dd = res.days.size, w = res.worst;
  const times = P.times.join(', '), pastN = res.fires.filter(f => f.past).length, dn = id => dev(id).name;
  const extra = `${res.unknown.length && state !== 'none' ? `<span class="st warn long">${I('alert')}${plural(res.unknown.length, 'device')} not checked (${res.unknown.map(id => dn(id) + ' is ' + ST[dev(id).state][2].toLowerCase()).join(', ')})</span>` : ''}${pastN && ['clear', 'clash', 'tail'].includes(state) ? `<span class="muted xs">${pastN === 1 ? "Today's fire that has already passed is" : pastN + ' fires that have already passed are'} not counted.</span>` : ''}`;
  const clearDays = P.days.filter(d => !res.days.has(d)), clearTxt = !clearDays.length ? 'No day is clear.' : clearDays.length > 4 ? `Clear on ${clearDays.length} days.` : 'Clear on ' + clearDays.map(d => DAYS[d].slice(0, 3)).join(', ') + '.';
  const V8 = (REAL ? verdictReal(P, res, D, dd, w, clearTxt, times) : {
    clear: ['clear', `0<small>/${n}</small>`, 'check', `All ${plural(n, 'device')} free on ${D} of ${D} days`, `At ${times}, even on a slow day (p90, ${res.l90} min).`],
    clash: ['clash', `${k}<small>/${n}</small>`, 'alert', `${k} of ${plural(n, 'device')} clash on ${dd} of ${D} days`, w ? `Worst: ${DAYS[w.d]} at ${w.t}. ${dn(w.dev)} is ${w.oa <= w.a ? 'still busy with' : 'needed by'} ${w.other}${w.oa <= w.a ? ' until ' + hm(w.until) : ' at ' + hm(w.oa)}, an overlap of ${Math.round(w.x1 - w.x0)} min. ${clearTxt}` : ''],
    tail: ['tail', `${k}<small>/${n}</small>`, 'half', `Starts clean, but ${plural(k, 'device')} may still be busy on ${dd} of ${D} days`, w ? (w.self ? `Fine on a usual day (${res.l50} min). On a slow day (${res.l90} min) ${w.other} may still be running at ${w.t}. ${clearTxt}` : `Fine on a usual day (${res.l50} min). On a slow day (${res.l90} min) it runs ${Math.round(w.x1 - w.x0)} min into ${w.other} at ${hm(w.oa)}. ${clearTxt}`) : ''],
    unmeasured: ['', `–<small>/${n}</small>`, 'info', 'Not measured yet: checked with a 30 min estimate', 'No clash was found with that estimate. The check firms up after 5 finished runs.'],
    checking: ['dim', `<span class="skel" style="width:3rem;height:3rem;display:block"></span>`, 'half', 'Checking 7 days…', 'Comparing with every other schedule on these devices.'],
    cantcheck: ['', `?<small>/${n}</small>`, 'alert', "Couldn't check for clashes", 'The list of other schedules did not load. Saving is still checked by the hub.'],
    none: ['', `0<small>/0</small>`, 'info', 'Pick at least one device', 'The check needs to know which devices this schedule uses.'],
  })[state];
  return `<div class="verdict ${V8[0]}" data-state="${state}"><div class="vecl" aria-hidden="true">${eclBig(state, res)}<div class="count num">${V8[1]}</div></div><div class="col tight"><div class="hl">${I(V8[2])}<span>${V8[3]}</span></div><div>${V8[4]}</div>${extra}
${state === 'clash' || state === 'tail' ? `<div class="links"><button data-a="asFixes">Show fixes</button>${w ? `<button data-a="asDay" data-v="${w.d}">Go to ${DAYS[w.d]}</button>` : ''}</div>` : ''}${state === 'cantcheck' ? `<div class="links"><button data-a="demoReset">Try again</button></div>` : ''}${['clear', 'clash', 'tail'].includes(state) ? weekStrip(P, res) : ''}</div></div>`;
}

/* ================= Schedules list ================= */
S.sc = { q: '', f: 'all' };
const reading = s => s.every ? `every ${everyWord(s.every)}, all day` : `${s.times.length > 1 ? s.times.slice(0, -1).join(', ') + ' and ' + s.times.slice(-1) : s.times[0]} ${s.days.length === 7 ? 'every day' : 'on ' + s.days.map(d => DAYS[d].slice(0, 3)).join(', ')}`;
function nextFire(s) { let best = null; s.days.forEach(d => s.times.forEach(t => { const a = d * 1440 + toMin(t); if (a > NOW && (best == null || a < best)) best = a; })); if (best == null) return null; const inM = best - NOW, d = Math.floor(best / 1440); return { label: `${d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : DAYS[d]} ${hm(best)}`, in: inM < 60 ? `in ${inM} min` : inM < 1440 ? `in ${Math.floor(inM / 60)} h ${pad(inM % 60)} min` : `in ${Math.floor(inM / 1440)} d` }; }
const rate = s => { const n = s.last.length, p = s.last.filter(x => x === 'p').length; return n ? `<span class="row tight">${dots(s.last)}<span class="num xs nowrap">${p} of ${n}</span></span>` : '<span class="muted xs">No fires yet</span>'; };
function schedRows() {
  const q = S.sc.q.trim().toLowerCase(), list = SCHEDULES.filter(s => (S.sc.f === 'all' || (S.sc.f === 'on') === s.enabled) && (!q || [s.name, s.owner, s.tags, s.branch].join(' ').toLowerCase().includes(q)));
  if (!list.length) return `<tr><td colspan="7"><div class="empty" style="border:0">${I('search')}<h2>No schedule matches</h2><p>Try a name, an owner or a tag.</p></div></td></tr>`;
  return list.map(s => { const nf = s.enabled ? nextFire(s) : null, r = evaluate(planOf(s), true); return `<tr><th scope="row"><a href="#/schedule/${s.id}">${esc(s.name)}</a><div class="xs muted">${esc(s.owner)}</div></th><td><span class="mono nowrap">${cadenceShort(s)}</span><div class="xs muted nowrap">${s.every ? 'All day' : s.days.length === 7 ? 'Every day' : s.days.map(d => DAYS[d].slice(0, 3)).join(', ')} · UTC</div></td>${REAL ? `<td><a href="#/device/${s.dev}" style="font-weight:400">${esc(dev(s.dev).name)}</a></td>` : `<td class="num">${s.devs.length}<div class="xs muted">${plural(s.devs.length, 'device')}</div></td>`}
<td>${!s.enabled ? `${st('paused')}<div class="xs muted">until ${s.pausedUntil}</div>` : `<span class="nowrap">${nf.label}</span><div class="xs muted num">${nf.in}</div>`}</td><td>${rate(s)}</td>
<td>${!s.enabled ? '<span class="muted">Not checked while paused</span>' : r.state === 'unmeasured' ? st('pending', 'Not measured yet') : st(r.state, r.state === 'clear' ? 'Clear for 7 days' : r.state === 'clash' ? `Clash on ${r.days.size} days` : `Tail risk on ${r.days.size} days`)}</td>
<td><div class="row tight"><a class="btn sm" href="#/assistant/${s.id}">${I('calendar')}Plan</a><button class="btn sm ghost icon-btn" data-a="confirmDel" data-v="the schedule “${esc(s.name)}”" aria-label="Delete ${esc(s.name)}">${I('trash')}</button></div></td></tr>`; }).join('');
}
V.schedules = {
  title: 'Schedules', demo: [['empty', 'No schedules yet']],
  render() {
    const head = `<div class="head"><div><h1>Schedules</h1><p class="sub">${REAL ? 'Runs that start by themselves. A schedule fires on one device: every so many minutes, or weekly at a set time.' : 'Runs that start by themselves. A schedule can fire several times a day on several devices.'}</p></div><div class="acts"><a class="btn primary" href="#/assistant/new">${I('plus')}New schedule</a></div></div>`;
    if (demo() === 'empty') return head + `<div class="empty">${I('calendar')}<h2>No schedules yet</h2><p>Save a run as an execution, then give it times. The assistant checks them against every other schedule before you save.</p><a class="btn primary" href="#/assistant/new">${I('plus')}New schedule</a></div>`;
    return head + `<div class="toolbar"><label class="search grow" style="max-width:22rem">${I('search')}<span class="sr">Search schedules</span><input type="search" data-i="scQ" data-k="scQ" value="${esc(S.sc.q)}" placeholder="Name, owner or tag" spellcheck="false"></label><div class="seg" role="group" aria-label="State">${[['all', 'All'], ['on', 'On'], ['off', 'Paused']].map(o => `<button data-a="scF" data-v="${o[0]}" aria-pressed="${S.sc.f === o[0]}">${o[1]}</button>`).join('')}</div></div>
<div class="panel flush scroll-x"><table class="tbl" style="min-width:900px"><thead><tr><th>Schedule</th><th>Fires</th><th>${REAL ? 'Device' : 'Targets'}</th><th>Next fire</th><th>Last fires</th><th>Next 7 days</th><th><span class="sr">Actions</span></th></tr></thead><tbody id="scRows">${schedRows()}</tbody></table></div>
<div class="legend"><span><span class="dots"><i></i></span>Passed</span><span><span class="dots"><i class="f"></i></span>Failed</span><span><span class="dots"><i class="b"></i></span>Broken</span><span><span class="dots"><i class="s"></i></span>Missed</span><span>Oldest on the left</span></div>`;
  },
};
A.scQ = el => { S.sc.q = el.value; part('scRows', schedRows()); };
A.scF = el => { S.sc.f = el.dataset.v; redraw(); };

/* ================= Schedule detail ================= */
S.sd = { open: 0 };
V.schedule = {
  title: 'Schedule', crumbs: a => [['Schedules', '#/schedules'], [(sched(a[0]) || SCHEDULES[0]).name]],
  render(a) {
    if (REAL) return scheduleReal(a);
    const s = sched(a[0]) || SCHEDULES[0], nf = s.enabled ? nextFire(s) : null, r = evaluate(planOf(s), true), n = s.last.length, p = s.last.filter(x => x === 'p').length;
    const fires = s.last.slice().reverse().map((o, i) => ({ o, j: s.last.length - 1 - i, when: `${['Thu 03', 'Wed 02', 'Wed 02', 'Tue 01', 'Tue 01', 'Mon 30', 'Mon 30', 'Sun 29', 'Sun 29', 'Sat 28'][i]} ${s.times[(s.times.length - 1 + i) % s.times.length]}` }));
    return `<div class="head"><div><h1 class="row wrap">${esc(s.name)} ${s.enabled ? st('on') : st('paused', 'Paused until ' + s.pausedUntil)}</h1><p class="sub">Fires at ${reading(s)} (UTC) · owned by ${esc(s.owner)}</p></div><div class="acts"><button class="btn" data-a="schedEdit" data-v="${s.id}">${I('edit')}Edit</button><button class="btn" data-a="soon" data-v="${s.enabled ? 'Paused until you turn it on again' : 'Turned on'}">${I(s.enabled ? 'pause' : 'play')}${s.enabled ? 'Pause' : 'Turn on'}</button><button class="btn danger" data-a="confirmDel" data-v="the schedule “${esc(s.name)}”">${I('trash')}Delete</button><a class="btn primary" href="#/assistant/${s.id}">${I('calendar')}Plan times</a></div></div>
<div class="split r">
  <section class="lit" data-surface="alt">${nf ? `<div class="big num">${nf.label.split(' ').pop()}<small>${nf.label.replace(/ \S+$/, '').toLowerCase()}, ${nf.in}</small></div><p class="strong">Next fire on ${plural(s.devs.length, 'device')}. ${r.state === 'clear' ? 'Nothing else needs those devices then.' : r.state === 'clash' ? `It clashes on ${r.days.size} of the next 7 days.` : r.state === 'tail' ? 'It may overlap another schedule on a slow day.' : 'Its length has not been measured yet.'}</p>` : `<div class="big num">Paused</div><p class="strong">No fires until ${s.pausedUntil}. Turn it on to resume sooner.</p>`}
    <p class="muted">${s.runs >= 5 ? `Usually takes ${s.p50} min; a slow day takes ${s.p90} min (from ${s.runs} runs).` : 'Fewer than 5 finished runs, so the usual length is not known yet.'}</p></section>
  <section class="panel"><dl class="kv"><dt>Runs</dt><dd><span class="mono">${s.suite}</span> · <span class="mono">${esc(s.tags)}</span> on <span class="mono">${esc(s.branch)}</span></dd><dt>Pass rate</dt><dd>${n ? `<span class="row">${dots(s.last)}<span class="num">${p} of the last ${n} fires passed</span></span>` : 'No fires yet'}</dd><dt>Next 7 days</dt><dd>${!s.enabled ? 'Not checked while paused' : st(r.state === 'unmeasured' ? 'pending' : r.state, r.state === 'clear' ? 'Clear' : r.state === 'unmeasured' ? 'Not measured yet' : undefined)}</dd><dt>Start spread</dt><dd>Up to 2 min, so six devices do not all pull the build at once</dd></dl></section>
</div>
<div class="split">
  <section class="panel flush"><div class="ph"><h2>Past fires</h2><span class="note">One record per fire; open one to see each device's run</span></div>
  ${fires.length ? fires.slice(0, 6).map((f, i) => { const open = S.sd.open === i; return `<div class="scn" data-open="${open ? 1 : 0}"><button data-a="sdOpen" data-v="${i}" aria-expanded="${open}">${I(open ? 'chevd' : 'chevr')}<span class="st ${f.o === 'p' ? 'ok' : f.o === 'f' ? 'bad' : f.o === 'b' ? 'warn' : 'off'}">${I(f.o === 'p' ? 'check' : f.o === 'f' ? 'x' : f.o === 'b' ? 'alert' : 'skip')}</span><span class="nm mono">${f.when}</span><span class="xs muted">${f.o === 'p' ? 'All devices passed' : f.o === 'f' ? '1 of ' + s.devs.length + ' devices failed' : f.o === 'b' ? 'Could not run on 1 device' : 'Missed: the hub was restarting'}</span></button>
  ${open ? `<div class="body">${f.o === 's' ? `<p class="xs muted">No runs were started for this fire. The next fire ran normally.</p>` : `<ul class="list xs">${s.devs.map((id, k) => { const bad = f.o !== 'p' && k === badDev(s, f.j); return `<li><a class="grow" href="#/device/${id}">${dev(id).name}</a>${st(bad ? (f.o === 'f' ? 'failed' : 'broken') : 'passed')}<span class="num muted">${s.p50 - 3 + (k * 5) % 9} min</span><a class="btn sm" href="#/run/${bad ? 'r2038' : 'r2040'}">Run</a></li>`; }).join('')}</ul>`}</div>` : ''}</div>`; }).join('') : `<div class="empty" style="border:0">${I('clock')}<h2>It has not fired yet</h2><p>The first fire will appear here with one run per device.</p></div>`}</section>
  <section class="panel"><div class="ph"><h2>Targets</h2><span class="note">${plural(s.devs.length, 'device')}</span></div><ul class="list">${s.devs.map(id => { const d = dev(id); return `<li><a class="grow" href="#/device/${id}">${d.name}</a><span class="xs muted">${d.plat} ${d.os}</span>${st(d.state)}</li>`; }).join('')}</ul><p class="xs muted">A device that is offline or in maintenance when a fire starts is skipped, and the fire's record says so.</p></section>
</div>`;
  },
};
A.sdOpen = el => { const i = +el.dataset.v; S.sd.open = S.sd.open === i ? -1 : i; redraw(); };
/* ---------- one schedule, in the real shape: one device, one cadence, one run per fire ---------- */
const PASTDAY = ['Thu 03', 'Wed 02', 'Tue 01', 'Mon 30', 'Sun 29', 'Sat 28', 'Fri 27', 'Thu 26', 'Wed 25', 'Tue 24', 'Mon 23', 'Sun 22', 'Sat 21', 'Fri 20'];
/* when each of a schedule's recorded fires happened, newest first: walk back from now over its cadence */
function pastFires(s) {
  const out = [];
  for (let d = 0; d < PASTDAY.length && out.length < s.last.length; d++) { if (!s.days.includes((7 - d % 7) % 7)) continue; s.times.slice().reverse().forEach(t => { if ((d > 0 || toMin(t) <= NOW) && out.length < s.last.length) out.push(`${d === 0 ? 'Today' : PASTDAY[d]} ${t}`); }); }
  return out.map((when, i) => ({ when, o: s.last[s.last.length - 1 - i], run: (FIRE_RUNS[s.id] || [])[i] }));
}
const FIRE_WORD = { p: ['ok', 'check', 'Passed'], f: ['bad', 'x', 'Failed: tests did not pass'], b: ['warn', 'alert', 'Lab or setup problem: the run could not finish'], s: ['off', 'skip', 'Skipped: the device was still busy'] };
const OUTCOME = { started: ['ok', 'check', 'Started'], queued: ['off', 'clock', 'Queued'], skipped: ['off', 'skip', 'Skipped'], failed: ['bad', 'x', 'Did not start'] };
/* how two schedules on one device stand to each other over the week: clear, tail risk or clash */
const pairState = (s, x) => { const h = evaluate(planOf(s), true).hits.filter(k => k.other === x.name); return h.some(k => k.kind === 'clash') ? 'clash' : h.length ? 'tail' : 'clear'; };
function scheduleReal(a) {
  const s = sched(a[0]) || SCHEDULES[0], d = dev(s.dev), nf = s.enabled ? nextFire(s) : null, r = evaluate(planOf(s), true), n = s.last.length, p = s.last.filter(x => x === 'p').length, lf = LAST_FIRE[s.id];
  const fires = pastFires(s), others = SCHEDULES.filter(x => x.dev === s.dev && x.id !== s.id), lost = ['offline'].includes(d.state);
  return `<div class="head"><div><h1 class="row wrap">${esc(s.name)} ${s.enabled ? st('on') : st('paused', 'Paused until ' + s.pausedUntil)}</h1><p class="sub">Fires ${s.every ? '' : 'at '}${reading(s)} (UTC) on <a href="#/device/${d.id}">${esc(d.name)}</a> · owned by ${esc(s.owner)}</p></div><div class="acts"><button class="btn" data-a="schedEdit" data-v="${s.id}">${I('edit')}Edit</button><button class="btn" data-a="soon" data-v="${s.enabled ? 'Paused until you turn it on again' : 'Turned on'}">${I(s.enabled ? 'pause' : 'play')}${s.enabled ? 'Pause' : 'Turn on'}</button><button class="btn danger" data-a="confirmDel" data-v="the schedule “${esc(s.name)}”">${I('trash')}Delete</button><a class="btn primary" href="#/assistant/${s.id}">${I('calendar')}Plan times</a></div></div>
<div class="split r">
  <section class="lit" data-surface="alt">${nf ? `<div class="big num">${nf.label.split(' ').pop()}<small>${nf.label.replace(/ \S+$/, '').toLowerCase()}, ${nf.in}</small></div><p class="strong">Next fire on ${esc(d.name)}. ${lost ? 'The device is offline: unless it comes back, this fire is skipped.' : r.state === 'clear' ? 'Nothing else needs the device then.' : r.state === 'clash' ? `It clashes on ${r.days.size} of the next 7 days.` : r.state === 'tail' ? 'On a slow day another run may still be on the device.' : 'Its length has not been measured yet.'}</p>` : `<div class="big num">Paused</div><p class="strong">No fires until ${s.pausedUntil}. Turn it on to resume sooner.</p>`}
    <p class="muted">${s.runs >= 5 ? `Usually takes ${s.p50} min; a slow day takes ${s.p90} min (from ${s.runs} runs).` : 'Fewer than 5 finished runs, so the usual length is not known yet.'}</p></section>
  <section class="panel"><dl class="kv"><dt>Runs</dt><dd><span class="mono">${s.suite}</span> · <span class="mono">${esc(s.tags)}</span> on <span class="mono">${esc(s.branch)}</span></dd><dt>Cadence</dt><dd>${s.every ? `Every ${everyWord(s.every)}, all day: ${s.times.length} fires a day` : `Weekly at <span class="mono">${s.at}</span> on ${s.days.length === 7 ? 'every day' : s.days.map(k => DAYS[k].slice(0, 3)).join(', ')}`}</dd><dt>Device</dt><dd class="row tight wrap"><a href="#/device/${d.id}">${esc(d.name)}</a>${st(d.state)}</dd><dt>Pass rate</dt><dd>${n ? `<span class="row">${dots(s.last)}<span class="num">${p} of the last ${n} fires passed</span></span>` : 'No fires yet'}</dd><dt>Next 7 days</dt><dd>${!s.enabled ? 'Not checked while paused' : st(r.state === 'unmeasured' ? 'pending' : r.state, r.state === 'clear' ? 'Clear' : r.state === 'unmeasured' ? 'Not measured yet' : undefined)}</dd><dt>Last fire</dt><dd>${lf ? `<span class="row tight wrap"><span class="st ${OUTCOME[lf[0]][0]}">${I(OUTCOME[lf[0]][1])}${OUTCOME[lf[0]][2]}</span><span class="muted">${lf[1]}</span></span>${lf[2] ? `<div class="xs muted">${esc(lf[2])}</div>` : ''}` : 'It has not fired yet'}</dd></dl></section>
</div>
<div class="split">
  <section class="panel"><div class="ph"><h2>Past fires</h2><span class="note">One run per fire, newest first</span></div>
  ${fires.length ? `<ul class="list">${fires.slice(0, 8).map(f => `<li><span class="st ${FIRE_WORD[f.o][0]}">${I(FIRE_WORD[f.o][1])}</span><span class="mono nowrap">${f.when}</span><span class="grow xs">${FIRE_WORD[f.o][2]}</span>${f.o === 's' ? '' : `<span class="num muted xs nowrap">${s.p50 + (f.o === 'p' ? 0 : 6)} min</span><a class="btn sm" href="#/run/${f.run || (f.o === 'p' ? 'r2040' : 'r2038')}">Run</a>`}</li>`).join('')}</ul>` : `<div class="empty" style="border:0">${I('clock')}<h2>It has not fired yet</h2><p>The first fire will appear here with its run.</p></div>`}</section>
  <section class="panel"><div class="ph"><h2>Also on this device</h2><span class="note">${others.length ? plural(others.length, 'other schedule') : 'No other schedule'}</span></div>
  ${others.length ? `<ul class="list">${others.map(x => `<li><span class="col tight grow"><a href="#/schedule/${x.id}">${esc(x.name)}</a><span class="xs muted">${x.every ? 'Every ' + everyWord(x.every) : x.at + ' ' + (x.days.length === 7 ? 'every day' : x.days.map(k => DAYS[k].slice(0, 3)).join(', '))}${x.enabled ? '' : ' · paused'}</span></span>${x.enabled && s.enabled ? st(pairState(s, x)) : st('paused')}</li>`).join('')}</ul>` : `<p class="muted">${esc(s.name)} has ${esc(d.name)} to itself.</p>`}
  <p class="xs muted">The hub refuses two schedules on one device that fire under ${RULE_MIN} minutes apart. A fire that finds the device busy is queued behind the run that holds it, or skipped; its record says which.</p></section>
</div>`;
}
A.schedEdit = el => { const s = sched(el.dataset.v); if (REAL) return schedEditReal(s); dialog(`Edit ${esc(s.name)}`, `<div class="form"><div class="field full"><label for="seName">Name</label><input type="text" id="seName" value="${esc(s.name)}"></div>
<div class="field full"><span class="lab">Fire times</span><div class="row wrap tight">${s.times.map(t => `<span class="tag mono">${t}</span>`).join('')}<a class="btn sm" href="#/assistant/${s.id}">${I('calendar')}Change in the assistant</a></div><span class="hint">Reads as: ${reading(s)}. Times are a plain list, so a schedule can fire as often as you need.</span></div>
<div class="field"><label for="seTz">Time zone</label><select id="seTz"><option>UTC</option><option>Europe/Berlin</option><option>Asia/Kolkata</option><option>America/New_York</option></select><span class="hint">Days and clash checks follow this zone.</span></div>
<div class="field"><label for="seJ">Spread starts by up to</label><select id="seJ"><option>No spread</option><option selected>2 min</option><option>5 min</option></select></div>
<div class="field"><label for="seP">Pause until</label><input type="text" id="seP" placeholder="e.g. Mon 14 Dec" value="${s.pausedUntil || ''}"><span class="hint">Leave empty to keep it on.</span></div>
<div class="field"><label for="seO">Owner</label><select id="seO">${['QA platform', 'Payments', 'Release', 'Design systems', 'you'].map(o => `<option${o === s.owner ? ' selected' : ''}>${o}</option>`).join('')}</select><span class="hint">Gets the message when a fire fails.</span></div></div>`, `<button class="btn" data-a="closeDlg">Cancel</button><button class="btn primary" data-a="didConfirm" data-v="Saved ${esc(s.name)}">Save</button>`, true); };
const schedEditReal = s => dialog(`Edit ${esc(s.name)}`, `<div class="form"><div class="field full"><label for="seName">Name</label><input type="text" id="seName" value="${esc(s.name)}"></div>
<div class="field full"><span class="lab">Fires</span><div class="row wrap tight"><span class="tag mono">${cadenceShort(s)}</span><span class="tag">${esc(dev(s.dev).name)}</span><a class="btn sm" href="#/assistant/${s.id}">${I('calendar')}Change in the assistant</a></div><span class="hint">Reads as: ${reading(s)}. The time, the days and the device are changed in the assistant, because it checks them against every other schedule first.</span></div>
<div class="field"><label for="seBusy">If the device is busy when it fires</label><select id="seBusy"><option selected>Queue the run behind the one that holds it</option><option>Skip this fire</option></select></div>
<div class="field"><label for="seTz">Time zone</label><select id="seTz"><option>UTC</option><option>Europe/Berlin</option><option>Asia/Kolkata</option><option>America/New_York</option></select><span class="hint">Days and clash checks follow this zone.</span></div>
<div class="field"><label for="seP">Pause until</label><input type="text" id="seP" placeholder="e.g. Mon 14 Dec" value="${s.pausedUntil || ''}"><span class="hint">Leave empty to keep it on.</span></div>
<div class="field"><label for="seO">Owner</label><select id="seO">${[...new Set(SCHEDULES.map(x => x.owner))].map(o => `<option${o === s.owner ? ' selected' : ''}>${o}</option>`).join('')}</select><span class="hint">Gets the message when a fire fails.</span></div></div>`, `<button class="btn" data-a="closeDlg">Cancel</button><button class="btn primary" data-a="didConfirm" data-v="Saved ${esc(s.name)}">Save</button>`, true);

/* ================= Scheduling assistant ================= */
S.as = { id: null };
function asInit(id) {
  const s = sched(id);
  S.as = s ? Object.assign(planOf(s), { name: s.name, runs: s.runs, isNew: false }) : { id: 'new', name: 'New schedule', times: ['09:00'], devs: [], days: [0, 1, 2, 3, 4, 5, 6], p50: 0, p90: 0, measured: false, runs: 0, isNew: true, every: 0 };
  Object.assign(S.as, { day: Math.min(...S.as.days), mode: 'plan', tailOn: true, last: null });
}
const asRes = () => evaluate(S.as, S.as.tailOn);
const asForced = () => ({ checking: 'checking', cantcheck: 'cantcheck' }[demo()]);
function asDays(res) { return `<div class="days" role="group" aria-label="Day">${DAYS.map((d, i) => { const on = S.as.days.includes(i), k = on ? res.dayState(i) : 'off'; return `<button data-a="asDay" data-v="${i}" aria-pressed="${S.as.day === i}" class="${k}"><span>${d}</span><span class="mk">${k === 'clash' ? ecl('clash') + 'Clash' : k === 'tail' ? ecl('tail') + 'Tail' : k === 'off' ? ecl('none') + 'No fire' : ecl('clear') + 'Clear'}</span></button>`; }).join('')}</div>`; }
/* the cadence in the real shape: weekly at one time on chosen weekdays, or every N minutes all day */
const everyTimes = n => Array.from({ length: Math.floor(1440 / n) }, (_, i) => hm(i * n));
const asDevNote = () => REAL ? (S.as.devs.length ? 'One device per schedule' : 'Pick one') : S.as.devs.length + ' picked';
function asStepsReal() {
  const P = S.as, l50 = P.measured ? P.p50 : 30, l90 = P.measured ? P.p90 : 30;
  const kind = `<div class="seg" role="group" aria-label="Cadence"><button data-a="asKind" data-v="weekly" aria-pressed="${!P.every}">Weekly at a time</button><button data-a="asKind" data-v="interval" aria-pressed="${!!P.every}">Every so many minutes</button></div>`;
  if (P.every) return `${kind}<div class="row wrap tight"><label class="row tight"><span>Every</span><select data-i="asEvery" data-k="asEvery">${[30, 60, 120, 240, 360, 720].map(n => `<option value="${n}"${P.every === n ? ' selected' : ''}>${n < 60 ? n + ' min' : n / 60 + ' h'}</option>`).join('')}</select></label><span class="xs muted num">${P.times.length} fires a day, counted from 00:00. Each run usually takes ${l50} min, ${l90} on a slow day.</span></div>`;
  const t = P.times[0];
  return `${kind}<div class="row wrap tight"><span class="stepper"><button class="btn sm" data-a="asStep" data-v="0:-15" aria-label="${t}: 15 min earlier">−15</button><button class="btn sm" data-a="asStep" data-v="0:-5" aria-label="${t}: 5 min earlier">−5</button><input type="text" inputmode="numeric" value="${t}" data-c="asTime" data-v="0" data-k="asT0" aria-label="Fire time, 24-hour, like 21:15" maxlength="5" spellcheck="false" autocomplete="off"><button class="btn sm" data-a="asStep" data-v="0:5" aria-label="${t}: 5 min later">+5</button><button class="btn sm" data-a="asStep" data-v="0:15" aria-label="${t}: 15 min later">+15</button></span><span class="xs muted num">ends ${hm(toMin(t) + l50)} usually, ${hm(toMin(t) + l90)} on a slow day</span></div>
<div class="row wrap tight" role="group" aria-label="Days it fires">${DAYS.map((dn, i) => `<button class="btn sm" data-a="asWd" data-v="${i}" aria-pressed="${P.days.includes(i)}">${dn.slice(0, 3)}</button>`).join('')}</div>`;
}
function asStepsOld() { return `<ul class="col">${S.as.times.map((t, i) => `<li class="row wrap tight"><span class="stepper"><button class="btn sm" data-a="asStep" data-v="${i}:-15" aria-label="${t}: 15 min earlier">−15</button><button class="btn sm" data-a="asStep" data-v="${i}:-5" aria-label="${t}: 5 min earlier">−5</button><input type="text" inputmode="numeric" value="${t}" data-c="asTime" data-v="${i}" data-k="asT${i}" aria-label="Fire ${i + 1} time, 24-hour, like 21:15" maxlength="5" spellcheck="false" autocomplete="off"><button class="btn sm" data-a="asStep" data-v="${i}:5" aria-label="${t}: 5 min later">+5</button><button class="btn sm" data-a="asStep" data-v="${i}:15" aria-label="${t}: 15 min later">+15</button></span><span class="xs muted num">ends ${hm(toMin(t) + (S.as.measured ? S.as.p50 : 30))} usually, ${hm(toMin(t) + (S.as.measured ? S.as.p90 : 30))} on a slow day</span>${S.as.times.length > 1 ? `<button class="btn sm ghost icon-btn right" data-a="asDelT" data-v="${i}" aria-label="Remove the ${t} fire">${I('trash')}</button>` : ''}</li>`).join('')}</ul><button class="btn sm" data-a="asAddT" style="align-self:flex-start">${I('plus')}Add a fire time</button>`; }
function asSteps() { return REAL ? asStepsReal() : asStepsOld(); }
function asGrid(res) {
  const P = S.as, D = P.day, lo = D * 1440, hi = lo + 1440, bks = otherBookings(P.id), pc = m => ((m - lo) / 1440 * 100).toFixed(3) + '%', wd = (a, b) => ((Math.min(b, hi) - Math.max(a, lo)) / 1440 * 100).toFixed(3) + '%';
  const late = m => (m - lo) / 1440 > 0.8;
  if (!P.devs.length) return `<div class="empty">${I('device')}<h2>${REAL ? 'No device picked' : 'No devices picked'}</h2><p>${REAL ? 'Pick a device on the right to see its day.' : 'Pick devices on the right to see their day.'}</p></div>`;
  const axis = `<div></div><div class="axis">${[0, 3, 6, 9, 12, 15, 18, 21, 24].map(h => `<span style="left:${h / 24 * 100}%">${pad(h)}:00</span>`).join('')}</div>`;
  const rows = P.devs.map((id, ri) => {
    const d = dev(id), un = res.unknown.includes(id);
    const others = bks.filter(b => b.dev === id && b.a < hi && b.b > lo).map(b => `<span class="bk ${b.kind}" style="left:${pc(Math.max(b.a, lo))};width:${wd(b.a, b.b)}" title="${esc(b.name)} ${hm(b.a)}–${hm(b.b)}">${b.kind === 'run' ? '' : SKEY[b.name] || ''}</span>`).join('');
    const ours = P.days.includes(D) && P.every ? P.times.map(t => { const a = lo + toMin(t); return `<span class="bk ours" style="left:${pc(a)};width:${wd(a, a + res.l90)};${a < NOW ? 'opacity:.45' : ''}" title="Fire at ${t}"><span class="p50" style="width:${(res.l50 / res.l90 * 100).toFixed(1)}%"></span></span>`; }).join('') + `<span class="sr">${P.times.length} fires, one every ${everyWord(P.every)}</span>` : P.days.includes(D) ? P.times.map((t, i) => { const a = lo + toMin(t), past = a < NOW; return `<button class="bk ours" data-fire="${i}" ${ri === 0 ? '' : 'tabindex="-1"'} style="left:${pc(a)};width:${wd(a, a + res.l90)};touch-action:none;cursor:grab;${past ? 'opacity:.45' : ''}" aria-label="Fire at ${t} on ${d.name}${past ? ', already passed' : ''}. Arrow keys move it 5 minutes."><span class="p50" style="width:${(res.l50 / res.l90 * 100).toFixed(1)}%"></span></button><span class="bl bl-t mono${late(a) ? ' flip' : ''}" style="left:${pc(a)}">${t}</span>`; }).join('') : '';
    const hits = res.hits.filter(h => h.dev === id && h.d === D).map(h => `<span class="bk ${h.kind === 'clash' ? 'hit' : 'tailhit'}" style="left:${pc(h.x0)};width:${wd(h.x0, h.x1)}" title="${h.kind === 'clash' ? 'Clash' : 'Tail risk'} with ${esc(h.other)}"></span>`).join('');
    return `<div class="lab"><a href="#/device/${id}">${d.name}</a></div><div class="lane">${[6, 12, 18].map(h => `<span class="tick" style="left:${h / 24 * 100}%"></span>`).join('')}${un ? `<span class="offl">${ST[d.state][2]}: not checked, will be skipped</span>` : others + ours + hits}${D === 0 ? `<span class="now" style="left:${pc(NOW)}" title="Now, ${hm(NOW)}"></span>` : ''}</div>`;
  }).join('');
  const seen = {}; bks.filter(b => b.kind === 'other' && P.devs.includes(b.dev) && b.a < hi && b.b > lo).forEach(b => { (seen[b.name] = seen[b.name] || new Set()).add(`${hm(b.a)}–${hm(b.b)}`); });
  const keys = Object.keys(seen).map(n => `<span class="tag long"><b class="mono">${SKEY[n]}</b>${esc(n)} <span class="num">${[...seen[n]].join(', ')}</span></span>`).join('');
  return `<div class="scroll-x"><div class="tl">${axis}${rows}</div></div>
${keys ? `<div class="row wrap tight xs"><span class="muted">${REAL ? 'Other schedules on this device this day:' : 'Other schedules on these devices this day:'}</span>${keys}</div>` : `<p class="xs muted">${REAL ? 'No other schedule uses this device on this day.' : 'No other schedule uses these devices on this day.'}</p>`}
<div class="legend"><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect y="3" width="14" height="8" rx="2" fill="var(--accent-tint-2)" stroke="var(--accent)"/></svg>This schedule (darker part: usual length; full width: slow day)</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect y="3" width="14" height="8" rx="2" fill="color-mix(in oklab, var(--ink) 24%, transparent)"/></svg>Another schedule</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect y="3" width="14" height="8" rx="2" fill="color-mix(in oklab, var(--ink) 40%, transparent)"/></svg>A run in progress</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect y="1" width="14" height="12" fill="none" stroke="var(--danger)" stroke-width="2"/><path d="M0 10l8-8M5 14l9-9" stroke="var(--danger)" stroke-width="2"/></svg>Clash</span>${S.as.tailOn ? `<span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="0.5" y="1.5" width="13" height="11" fill="none" stroke="var(--warning)" stroke-dasharray="3 2"/></svg>Tail risk</span>` : ''}${D === 0 ? `<span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="6" width="2" height="14" fill="var(--ink)"/></svg>Now</span>` : ''}</div>
<p class="xs muted">${P.every ? 'A schedule that fires every so many minutes has no single fire to drag. Change how often it fires above.' : 'Drag a fire, or focus it and press the left and right arrow keys (5 min; with Shift, 15 min).'}</p>`;
}
function asSugg(res) {
  if (res.state === 'clear' || res.state === 'unmeasured') return `<p class="muted">Nothing to fix. ${res.state === 'clear' ? (REAL ? 'Every fire has the device to itself.' : 'Every fire has its devices to itself.') : ''}</p>`;
  if (res.state === 'none') return `<p class="muted">${REAL ? 'Pick a device first.' : 'Pick devices first.'}</p>`;
  const list = suggestions(S.as, res, S.as.tailOn);
  if (!list.length) return `<p>${REAL ? 'No single move clears this. Try another device, or a different part of the day (see Capacity).' : 'No single move clears this. Try fewer devices, or a different part of the day (see Capacity).'}</p>`;
  return `<ul class="list">${list.map(g => g.kind === 'move' ? `<li><span class="col tight grow"><span class="strong">Move ${g.from} to <span class="mono">${g.to}</span></span><span class="xs muted">${g.by} min ${g.dir < 0 ? 'earlier' : 'later'}. Clears that fire on every day.</span></span><button class="btn sm primary" data-a="asUse" data-v="move|${g.from}|${g.to}">Use</button></li>` : `<li><span class="col tight grow"><span class="strong">Swap ${dev(g.from).name} for ${dev(g.to).name}</span><span class="xs muted">Same platform, free at every fire.</span></span><button class="btn sm" data-a="asUse" data-v="swap|${g.from}|${g.to}">Use</button></li>`).join('')}</ul>`;
}
/* the real shape: a schedule has one device, so the list is a choice of one. Each device says how many other schedules already fire on it. */
function asDevsReal(res) { return `<div role="radiogroup" aria-label="Device"><ul class="col tight">${HOSTS.map(h => `<li class="xs muted">${h.name}</li>` + DEVICES.filter(d => d.host === h.id).map(d => { const on = S.as.devs.includes(d.id), hit = res.devs.has(d.id), nOther = SCHEDULES.filter(x => x.dev === d.id && x.id !== S.as.id && x.enabled).length; return `<li><label class="check" style="width:100%"><input type="radio" name="asDevOne" data-i="asDev" data-v="${d.id}" data-k="asD${d.id}" ${on ? 'checked' : ''}><span class="grow">${esc(d.name)} <span class="muted xs">${nOther ? plural(nOther, 'schedule') : 'no schedule'}</span></span>${on && hit ? st(res.state === 'tail' ? 'tail' : 'clash') : d.state === 'offline' ? st(d.state) : ''}</label></li>`; }).join('')).join('')}</ul></div>`; }
function asDevs(res) { if (REAL) return asDevsReal(res); return `<ul class="col tight">${DEVICES.map(d => { const on = S.as.devs.includes(d.id), hit = res.devs.has(d.id); return `<li><label class="check" style="width:100%"><input type="checkbox" data-i="asDev" data-v="${d.id}" data-k="asD${d.id}" ${on ? 'checked' : ''}><span class="grow">${d.name} <span class="muted xs">${d.plat}</span></span>${on && hit ? st(res.state === 'tail' ? 'tail' : 'clash') : d.state === 'offline' || d.state === 'maintenance' ? st(d.state) : ''}</label></li>`; }).join('')}</ul>`; }
function asFoot(res) {
  const stt = asForced() || res.state, block = (REAL ? { clash: res.hits.some(h => h.rule) ? `Move it at least ${RULE_MIN} min from the other schedule to save` : 'Resolve the clash to save', none: 'Pick a device to save', checking: 'Checking…' } : { clash: `Resolve the clash on ${plural(res.devs.size, 'device')} to save`, none: 'Pick at least one device to save', checking: 'Checking…' })[stt];
  return `${block ? `<span class="st bad long">${I('alert')}${block}</span>` : stt === 'tail' ? `<span class="st warn long">${I('half')}Saving is allowed. On a slow day ${REAL ? 'the run' : plural(res.devs.size, 'device')} may start late.</span>` : stt === 'cantcheck' ? `<span class="st warn long">${I('alert')}Not checked here. The hub will refuse a clash when you save.</span>` : REAL ? `<span class="muted">Fires ${S.as.every ? 'every ' + everyWord(S.as.every) : 'at ' + S.as.times.join(', ')} on ${esc(dev(S.as.devs[0]).name)}.</span>` : `<span class="muted">Fires at ${S.as.times.join(', ')} on ${plural(S.as.devs.length, 'device')}.</span>`}
<span class="grow"></span><a class="btn" href="#/schedules">Cancel</a><button class="btn primary" data-a="asApply" ${block ? 'disabled' : ''}>${S.as.isNew ? 'Create schedule' : 'Save times'}</button>`;
}
function asCapacity() {
  const P = S.as, bks = otherBookings(P.id), n = Math.max(1, P.devs.length), l = P.measured ? P.p90 : 30;
  const mine = []; P.days.forEach(d => P.times.forEach(t => P.devs.forEach(id => mine.push({ dev: id, a: d * 1440 + toMin(t), b: d * 1440 + toMin(t) + l }))));
  const cell = (d, h) => { const a = d * 1440 + h * 60, b = a + 60; return P.devs.filter(id => bks.concat(mine).some(k => k.dev === id && k.a < b && k.b > a)).length; };
  return `<div class="scroll-x"><div class="heat" role="img" aria-label="Share of the picked devices that are booked, per hour, for 7 days"><span></span>${Array.from({ length: 24 }, (_, h) => `<span class="hh">${h % 3 === 0 ? pad(h) : ''}</span>`).join('')}${DAYS.map((dn, d) => `<span class="muted">${dn.slice(0, 3)}</span>${Array.from({ length: 24 }, (_, h) => { const c = cell(d, h); return `<span class="c${c >= n ? ' full' : ''}" style="--v:${Math.round(c / n * 100)}" title="${dn} ${pad(h)}:00, ${c} of ${n} booked"></span>`; }).join('')}`).join('')}</div></div>
<div class="legend"><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect width="14" height="14" rx="3" fill="var(--sunken)" stroke="var(--border)"/></svg>All free</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect width="14" height="14" rx="3" fill="color-mix(in oklab, var(--ink) 50%, var(--sunken))"/></svg>Most booked</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="3" fill="color-mix(in oklab, var(--ink) 70%, var(--sunken))" stroke="var(--warning)" stroke-width="1.5"/></svg>Every picked device booked</span></div>
<p class="xs muted">Counts this schedule and every other one, through each run's slow-day length. Pale hours are where a new fire fits most easily.</p>`;
}
function asForecast(res) {
  return `<div class="auto sm">${DAYS.map((dn, d) => { const fs = res.fires.filter(f => f.d === d); return `<div class="panel"><div class="row"><span class="strong grow">${dn}</span>${fs.length ? st(res.dayState(d)) : '<span class="muted xs">No fire</span>'}</div><ul class="col tight xs">${S.as.every && fs.length > 6 ? asManyFires(res, d, fs) : fs.map(f => { const h = res.hits.filter(x => x.d === d && x.t === f.t), k = h.some(x => x.kind === 'clash') ? 'clash' : h.length ? 'tail' : 'clear'; return `<li class="row"><span class="mono">${f.t}</span>${f.past ? '<span class="muted">already passed, not counted</span>' : `<span class="grow">${REAL ? (k === 'clear' ? 'the device is free' : 'busy with ' + esc(h[0].other)) : k === 'clear' ? plural(res.known.length, 'device') + ' free' : new Set(h.map(x => x.dev)).size + ' busy with ' + esc(h[0].other)}</span>`}</li>`; }).join('')}</ul></div>`; }).join('')}</div>`;
}
function asManyFires(res, d, fs) { const left = fs.filter(f => !f.past), bad = left.filter(f => res.hits.some(x => x.d === d && x.t === f.t)); return `<li class="row"><span class="mono">${left.length} fires</span><span class="grow">${bad.length ? `${bad.length} meet another booking, the first at ${bad[0].t}` : 'the device is free at each'}</span></li>${fs.length > left.length ? `<li class="muted">${fs.length - left.length} already passed, not counted</li>` : ''}`; }
function asAsk() {
  const P = S.as, bks = otherBookings(P.id), l = P.measured ? P.p90 : 30, known = P.devs.filter(id => !['offline', 'maintenance'].includes(dev(id).state));
  let first = null; for (let m = Math.ceil((NOW + 1) / 5) * 5; m < 7 * 1440 && first == null; m += 5) if (!known.some(id => bks.some(b => b.dev === id && (b.a < m + l && b.b > m || REAL && b.kind === 'other' && Math.abs(b.a - m) < RULE_MIN)))) first = m;
  let quiet = null, qv = 99; for (let h = 0; h < 24; h++) { let v = 0; for (let d = 0; d < 7; d++) v += known.filter(id => bks.some(b => b.dev === id && b.a < d * 1440 + h * 60 + 60 && b.b > d * 1440 + h * 60)).length; if (v < qv) { qv = v; quiet = h; } }
  const ans = { first: first == null ? 'No gap of that length exists in the next 7 days for all picked devices.' : `<span class="strong">${Math.floor(first / 1440) === 0 ? 'Today' : DAYS[Math.floor(first / 1440)]} at <span class="mono">${hm(first)}</span></span>: ${REAL ? (known.length ? esc(dev(known[0]).name) + ' is' : 'the device is') + ` free for the ${l} min a slow day needs, and no other schedule fires on it within ${RULE_MIN} min.` : `all ${plural(known.length, 'checked device')} are free for the ${l} min a slow day needs.`}`, quiet: `<span class="strong"><span class="mono">${pad(quiet)}:00–${pad((quiet + 1) % 24)}:00</span></span> is the quietest hour across the week for these devices (${qv} device-hours booked out of ${known.length * 7}).`, who: res => res.hits.length ? `${[...new Set(res.hits.map(h => h.other))].join(' and ')} overlap this plan.` : 'Nothing else uses these devices at these times.' };
  return `<p class="muted">Three questions the assistant can answer from the bookings it already holds. It does not guess: each answer is computed from the same data as the grid.</p>
<div class="row wrap tight">${[['first', REAL ? 'When is the device next free for a whole run?' : 'When is the first slot free on all picked devices?'], ['quiet', 'Which hour is quietest this week?'], ['who', REAL ? 'What else fires on this device at these times?' : 'What else uses these devices at these times?']].map(q => `<button class="btn sm" data-a="asQ" data-v="${q[0]}" aria-pressed="${S.as.q === q[0]}">${q[1]}</button>`).join('')}</div>
${S.as.q ? `<div class="callout info" role="status">${I('info')}<div class="col tight grow"><span>${S.as.q === 'who' ? ans.who(asRes()) : ans[S.as.q]}</span>${S.as.q === 'first' && first != null ? `<button class="btn sm" data-a="asUse" data-v="set|${hm(first)}" style="align-self:flex-start">Use ${hm(first)} for the first fire</button>` : ''}</div></div>` : ''}`;
}
V.assistant = {
  title: 'Scheduling assistant', demo: [['checking', 'Checking'], ['cantcheck', "Couldn't check"]],
  crumbs: a => [['Schedules', '#/schedules'], ...(sched(a[0]) ? [[sched(a[0]).name, '#/schedule/' + a[0]]] : []), ['Scheduling assistant']],
  render(a) {
    if (S.as.id !== (a[0] || 'new')) asInit(a[0] || 'new');
    const P = S.as, res = asRes(), forced = asForced(); S.as.last = forced || res.state;
    const mode = P.mode, modes = [['plan', 'Plan'], ['ask', 'Ask'], ['capacity', 'Capacity'], ['forecast', 'Forecast']];
    const main = mode === 'plan' ? `<div class="split wide"><div class="col loose">
  <section class="panel"><div class="ph"><h2>${REAL ? 'When it fires' : 'Fire times'}</h2><span class="note">${REAL ? 'Each fire books the device for the slow-day length' : 'Each fire books every picked device for the slow-day length'}</span></div><div id="asSteps" class="col">${asSteps()}</div></section>
  <section class="panel"><div class="ph"><h2>${DAYS[P.day]}</h2><span class="note">${REAL ? 'What the device is doing that day' : 'What each picked device is doing that day'}</span></div><div id="asDays">${asDays(res)}</div><div id="asGrid" class="col">${asGrid(res)}</div></section></div>
  <div class="col loose"><section class="panel" id="asFixes" tabindex="-1"><div class="ph"><h2>Fixes</h2></div><div id="asSugg">${asSugg(res)}</div></section>
  <section class="panel"><div class="ph"><h2>${REAL ? 'Device' : 'Devices'}</h2><span class="note" id="asDevN">${asDevNote()}</span></div><div id="asDevs">${asDevs(res)}</div></section></div></div>`
      : mode === 'ask' ? `<section class="panel"><div class="ph"><h2>Ask</h2></div>${asAsk()}</section>`
        : mode === 'capacity' ? `<section class="panel"><div class="ph"><h2>How full are the picked devices?</h2><span class="note">Next 7 days, by hour</span></div>${asCapacity()}</section>`
          : `<section class="col"><div class="ph"><h2>Next 7 days, fire by fire</h2></div>${asForecast(res)}</section>`;
    return `<div class="head"><div><h1>Scheduling assistant</h1><p class="sub">${esc(P.name)} · checks the next 7 days against every other schedule and every running run</p></div><div class="acts"><div class="seg" role="tablist" aria-label="Mode">${modes.map(m => `<button role="tab" data-a="asMode" data-v="${m[0]}" aria-selected="${mode === m[0]}">${m[1]}</button>`).join('')}</div></div></div>
<div class="split r" style="align-items:stretch">
  <section class="panel"><dl class="kv"><dt>Fires</dt><dd id="asFactT"><span class="mono">${cadenceShort(P)}</span> · ${P.every ? 'all day' : P.days.length === 7 ? 'every day' : P.days.map(d => DAYS[d].slice(0, 3)).join(', ')} · UTC</dd><dt>Usual length</dt><dd>${P.measured ? `<span class="num">${P.p50} min</span> <span class="muted">(half of runs finish by then)</span>` : '<span class="muted">Not measured yet</span>'}</dd><dt>Slow day</dt><dd>${P.measured ? `<span class="num">${P.p90} min</span> <span class="muted">(9 in 10 finish by then; from ${P.runs} runs)</span>` : `<span class="muted">Using a 30 min estimate until 5 runs have finished</span>`}</dd></dl>
  <label class="check xs"><input type="checkbox" data-i="asTail" data-k="asTail" ${P.tailOn ? 'checked' : ''}>Show “may overlap on a slow day” as its own amber state (off: it counts as a clash)</label></section>
  <div id="asVerdict">${verdictHtml(P, res, forced)}</div>
</div>
<span class="sr" role="status" aria-live="polite" id="asSay"></span>
${main}
<div class="panel"><div class="row wrap" id="asFoot">${asFoot(res)}</div></div>`;
  },
  live() { if (S.as.mode === 'plan' && !S.drag && !asForced()) asSoft(false); },
};
function asSoft(focusFire) {
  const P = S.as, res = asRes(), forced = asForced();
  part('asVerdict', verdictHtml(P, res, forced)); part('asDays', asDays(res)); part('asGrid', asGrid(res)); part('asSugg', asSugg(res)); part('asFoot', asFoot(res)); part('asDevs', asDevs(res));
  part('asFactT', `<span class="mono">${cadenceShort(P)}</span> · ${P.every ? 'all day' : P.days.length === 7 ? 'every day' : P.days.map(d => DAYS[d].slice(0, 3)).join(', ')} · UTC`); part('asDevN', asDevNote());
  if (focusFire != null && focusFire !== false) { const b = $(`#asGrid [data-fire="${focusFire}"]`); if (b) b.focus(); }
  if (!S.drag && res.state !== P.last) { P.last = res.state; const t = $('#asVerdict .hl span'); part('asSay', t ? t.textContent : ''); }
}
const asMove = (i, m) => { S.as.times[i] = hm(Math.max(0, Math.min(1435, m))); };
A.asStep = el => { const [i, d] = el.dataset.v.split(':').map(Number); asMove(i, toMin(S.as.times[i]) + d); part('asSteps', asSteps()); asSoft(); const b = $(`[data-a="asStep"][data-v="${i}:${d}"]`); if (b) b.focus(); };
A.asTime = el => { const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(el.value.trim()); if (!m) { el.setAttribute('aria-invalid', 'true'); toast('Enter the time as hours and minutes, like 21:15', 'alert'); return; } asMove(+el.dataset.v, +m[1] * 60 + +m[2]); part('asSteps', asSteps()); asSoft(); };
A.asAddT = () => { const last = toMin(S.as.times[S.as.times.length - 1]); S.as.times.push(hm(Math.min(1435, last + 180))); redraw(); };
A.asDelT = el => { S.as.times.splice(+el.dataset.v, 1); redraw(); };
A.asDay = el => { S.as.day = +el.dataset.v; if (S.as.mode !== 'plan') S.as.mode = 'plan'; redraw(); };
A.asMode = el => { S.as.mode = el.dataset.v; redraw(); };
A.asKind = el => { const P = S.as; if (el.dataset.v === 'interval' && !P.every) { P.every = 60; P.times = everyTimes(60); P.days = [0, 1, 2, 3, 4, 5, 6]; } else if (el.dataset.v === 'weekly' && P.every) { P.every = 0; P.times = ['09:00']; } redraw(); };
A.asEvery = el => { S.as.every = +el.value; S.as.times = everyTimes(S.as.every); part('asSteps', asSteps()); asSoft(); const c = $('[data-k="asEvery"]'); if (c) c.focus(); };
A.asWd = el => { const P = S.as, i = +el.dataset.v, k = P.days.indexOf(i); if (k < 0) P.days.push(i); else if (P.days.length > 1) P.days.splice(k, 1); else { toast('A schedule fires on at least one day', 'alert'); return; } P.days.sort((x, y) => x - y); redraw(); };
A.asDev = el => { const id = el.dataset.v, i = S.as.devs.indexOf(id); if (REAL) S.as.devs = [id]; else { if (el.checked && i < 0) S.as.devs.push(id); if (!el.checked && i >= 0) S.as.devs.splice(i, 1); } asSoft(); const c = $(`[data-k="asD${id}"]`); if (c) c.focus(); };
A.asTail = el => { S.as.tailOn = el.checked; redraw(); };
A.asFixes = () => { const f = $('#asFixes'); if (f) { f.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); } };
A.asQ = el => { S.as.q = el.dataset.v; redraw(); };
A.asUse = el => { const [k, a, b] = el.dataset.v.split('|'); if (k === 'move') S.as.times = S.as.times.map(t => t === a ? b : t); else if (k === 'swap') S.as.devs = S.as.devs.map(d => d === a ? b : d); else if (k === 'set') { S.as.times[0] = a; S.as.mode = 'plan'; } redraw(); toast(k === 'swap' ? `Swapped to ${dev(b).name}` : 'Fire time changed. Nothing is saved until you press Save.'); };
A.asApply = () => { const s = sched(S.as.id); if (s) { s.times = S.as.times.slice().sort(); s.devs = S.as.devs.slice(); if (REAL) Object.assign(s, { dev: s.devs[0], every: S.as.every, at: S.as.every ? null : s.times[0], days: S.as.days.slice() }); } toast(REAL ? `${S.as.isNew ? 'Schedule created' : 'Saved'}: ${cadenceShort(S.as)} on ${dev(S.as.devs[0]).name}` : `${S.as.isNew ? 'Schedule created' : 'Times saved'}: ${S.as.times.slice().sort().join(', ')} on ${plural(S.as.devs.length, 'device')}`); go(s ? '#/schedule/' + s.id : '#/schedules'); };
document.addEventListener('change', ev => { const el = ev.target.closest('[data-c]'); if (el && A[el.dataset.c]) A[el.dataset.c](el, ev); });
document.addEventListener('pointerdown', ev => { const b = ev.target.closest('[data-fire]'); if (!b || ev.button) return; const i = +b.dataset.fire; S.drag = { i, x: ev.clientX, m: toMin(S.as.times[i]), w: b.parentElement.getBoundingClientRect().width }; ev.preventDefault(); });
document.addEventListener('pointermove', ev => { const g = S.drag; if (!g) return; const nm = Math.max(0, Math.min(1435, g.m + Math.round((ev.clientX - g.x) / g.w * 1440 / 5) * 5)); if (hm(nm) !== S.as.times[g.i]) { asMove(g.i, nm); asSoft(false); } });
document.addEventListener('pointerup', () => { if (S.drag) { const i = S.drag.i; S.drag = null; part('asSteps', asSteps()); asSoft(i); } });
document.addEventListener('keydown', ev => { const b = ev.target.closest && ev.target.closest('[data-fire]'); if (!b || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight')) return; ev.preventDefault(); const i = +b.dataset.fire; asMove(i, toMin(S.as.times[i]) + (ev.key === 'ArrowLeft' ? -1 : 1) * (ev.shiftKey ? 15 : 5)); part('asSteps', asSteps()); asSoft(i); });

/* ================= Analytics ================= */
function trend() {
  const g = rng(5), n = 30, ys = []; let v = 86; for (let i = 0; i < n; i++) { v += (93 - v) * 0.1 + (g() - 0.5) * 5; ys.push(Math.min(100, v)); } ys[n - 1] = 92;
  const X = i => i / (n - 1) * 100, Y = p => (1 - (p - 70) / 30) * 100, pts = ys.map((p, i) => `${X(i).toFixed(2)},${Y(p).toFixed(2)}`).join(' ');
  return chartFrame(`${[0, 50, 100].map(p => `<line class="gr" x1="0" x2="100" y1="${p}" y2="${p}"/>`).join('')}<line class="th" x1="0" x2="100" y1="${Y(95)}" y2="${Y(95)}"/><polyline class="ln" points="${pts}"/>`, { aria: `Pass rate per day for 30 days, from ${ys[0].toFixed(0)}% to 92%, lowest ${Math.min(...ys).toFixed(0)}%`, yt: [[0, '100%'], [50, 85], [100, 70]], notes: [[Y(95), 'target 95%']], dot: [100, Y(92)], xl: '30 days ago', xr: 'today' });
}
V.analytics = {
  title: 'Analytics',
  render() {
    const card = (title, note, body, link) => `<section class="panel"><div class="ph"><h2>${title}</h2><span class="note">${note}</span></div>${body}${link ? `<a class="btn sm" href="${link[1]}" style="align-self:flex-start">${link[0]}</a>` : ''}</section>`;
    const devs = ['a07', 'a12', 'a16', 'i03', 'i06'].map(id => dev(id).name), feats = FEATURES.map(f => f[0]), heat = [[0, 0, 0, 5, 0], [0, 0, 0, 1, 0], [0, 1, 0, 0, 0], [0, 0, 2, 4, 1], [0, 0, 0, 1, 0]];
    return `<div class="head"><div><h1>Analytics</h1><p class="sub">Last 30 days, all executions. Each panel answers one question and links to the runs behind it.</p></div><div class="acts"><button class="btn" data-a="soon" data-v="Report exported">${I('download')}Export</button></div></div>
<div class="split r"><section class="lit" data-surface="alt"><div class="big num">92%<small>of scenarios passed</small></div><p class="strong">Up 3 points on the 30 days before, and 3 points under the 95% target.</p><p class="muted">11,480 scenario results from 287 runs. Broken results (the test could not run) are counted as not passed.</p></section>
${card('Is quality improving?', 'Pass rate per day, %', trend(), ['Runs under 85%', '#/history'])}</div>
<div class="split">${card('Where do failures cluster?', 'Failed results, device by feature, 30 days', `<div class="scroll-x"><div class="cellgrid" style="grid-template-columns:${REAL ? 'minmax(7rem,13rem)' : '7rem'} repeat(${feats.length},minmax(4rem,1fr));min-width:30rem"><span></span>${feats.map(f => `<span class="muted" style="text-align:center">${f}</span>`).join('')}${devs.map((d, i) => `<span>${d}</span>${heat[i].map(v => `<span class="c${v >= 4 ? ' f' : v ? ' x' : ''} num">${v || ''}</span>`).join('')}`).join('')}</div></div><p class="xs">Checkout fails mostly on ${dev('a07').name} and ${dev('i03').name}: 9 of 16 failures. Both sit on hosts that ran hot this week.</p>`, ['Checkout failures', '#/run/r2038/scenarios'])}
${card('Why do runs fail?', 'Top reasons, results in 30 days', `<div class="col tight">${[['Element not found in time', 41], ['Wrong text or value', 23], ['Session could not start', 19], ['App closed unexpectedly', 8], ['Install failed', 4]].map(r => `<div class="hbar"><span>${r[0]}</span><span class="stack"><i class="p" style="width:${r[1] / 41 * 100}%"></i></span><span class="num">${r[1]}</span></div>`).join('')}</div><p class="xs muted">“Session could not start” is a lab problem, not an app problem: it is counted as broken.</p>`)}</div>
<div class="split r">${card('Which scenarios flip?', 'Last 20 runs each', `<ul class="list">${[['Pay with a saved card', 'ppfppfpppfppfppppfpp'], ['Suggestions appear while typing', 'ppppfppppppfpppppppp'], ['Gift message is saved', 'pppppppppfpppppfpppp']].map(f => `<li class="row wrap"><span class="grow">${f[0]}</span>${dots(f[1].split(''))}<span class="num xs">${f[1].split('').filter((c, i, a) => i && c !== a[i - 1]).length} flips</span></li>`).join('')}</ul>`, ['Open the status board', '#/board'])}
${card('Android or iOS?', 'Same scenarios, 30 days', `<div class="auto sm"><div class="col tight"><span class="muted xs">Android</span><span class="strong num" style="font-size:var(--t-xl)">95% passed</span><span class="num xs">usual run 31 min</span></div><div class="col tight"><span class="muted xs">iOS</span><span class="strong num" style="font-size:var(--t-xl)">88% passed</span><span class="num xs">usual run 39 min</span></div></div><p class="xs">iOS passes 7 points less and takes 8 min longer. Most of the gap is “session could not start” on host-west.</p>`)}</div>
<div class="split">${card('How long do suites take?', 'Usual and slow-day length, min', `<div class="col tight">${[['smoke', 34, 52], ['regression', 44, 60], ['full', 92, 104], ['layout', 51, 70]].map(s => `<div class="hbar"><span class="mono">${s[0]}</span><span class="stack" role="img" aria-label="${s[0]}: usually ${s[1]} min, slow day ${s[2]} min"><i class="p" style="width:${s[1] / 1.1}%"></i><i style="width:${(s[2] - s[1]) / 1.1}%;background:color-mix(in oklab, var(--ink) 20%, transparent)"></i></span><span class="num xs">${s[1]} / ${s[2]}</span></div>`).join('')}</div><p class="xs muted">The schedule clash check uses the slow-day number.</p>`, ['Schedules', '#/schedules'])}
${card('What changed since the last run?', 'Checkout regression, r2038 against r2035', `<ul class="list"><li>${st('failed', '2 newly failing')}<span class="grow xs muted">Pay with a saved card · Gift message is saved</span></li><li>${st('broken', '1 could not run')}<span class="grow xs muted">Profile header shows the name</span></li><li>${st('passed', '1 fixed')}<span class="grow xs muted">Reject an expired voucher</span></li></ul>`, ['Open r2038', '#/run/r2038'])}</div>`;
  },
};

/* ================= Status board ================= */
S.bd2 = { exec: 'checkout', only: false };
V.board = {
  title: 'Status board',
  render() {
    const cols = ['Android · Retail', 'iOS · Retail', 'Android · Wholesale', 'iOS · Wholesale'], g = rng(S.bd2.exec.length * 3);
    const cell = (s, c) => { const r = g(), k = s.status !== 'passed' && c < 2 ? s.status : r > 0.94 ? 'failed' : r > 0.9 ? 'skipped' : 'passed'; return k; };
    const feats = FEATURES.map(([f]) => { const rows = SCEN.filter(s => s.feature === f).map(s => ({ s, cells: cols.map((_, c) => cell(s, c)) })).filter(r => !S.bd2.only || r.cells.some(k => k !== 'passed')); return { f, rows }; }).filter(x => x.rows.length);
    return `<div class="head"><div><h1>Status board</h1><p class="sub">The latest result of every scenario on every target. Each saved execution has its own board.</p></div></div>
<div class="toolbar"><label class="row tight"><span class="muted">Execution</span><select data-i="bd2Exec" data-k="bd2Exec">${EXECS.map(x => `<option value="${x.id}"${S.bd2.exec === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label><label class="check"><input type="checkbox" data-i="bd2Only" data-k="bd2Only" ${S.bd2.only ? 'checked' : ''}>Only rows with a problem</label></div>
${feats.length ? `<div class="panel flush scroll-x"><table class="tbl" style="min-width:760px"><thead><tr><th>Scenario</th>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>${feats.map(x => `<tbody><tr><th colspan="${cols.length + 1}" scope="colgroup" class="muted xs" style="background:var(--sunken)">${x.f} · ${x.rows.length} scenarios</th></tr>${x.rows.map(r => `<tr><th scope="row" style="font-weight:400">${esc(r.s.name)}</th>${r.cells.map(k => `<td>${st(k)}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}</table></div>` : `<div class="empty">${I('check')}<h2>No scenario has a problem</h2><p>Every scenario passed on every target in its latest run.</p></div>`}`;
  },
};
A.bd2Exec = el => { S.bd2.exec = el.value; redraw(); };
A.bd2Only = el => { S.bd2.only = el.checked; redraw(); };

/* ================= Activity ================= */
S.ac = 'all';
const ACTS = REAL ? [['run', 'pulse', `Install check started on ${dev('i15').name}`, 'a teammate', 40], ['schedule', 'calendar', `Launch check fired on ${dev('a19').name}`, 'schedule', 1440], ['run', 'check', 'Search smoke passed, 9 of 9', 'you', 4300], ['device', 'probe', `${dev('a21').name} was plugged in again and is being checked`, 'host-north', 40], ['device', 'off', `${dev('i08').name} went offline`, 'host-west', 8040], ['build', 'box', 'Build 413 uploaded for Android and iOS', 'pipeline', 2400], ['schedule', 'calendar', `Morning smoke fired on ${dev('i03').name}`, 'schedule', 14040], ['fleet', 'alert', 'host-west missed 3 heartbeats', 'hub', 2500], ['schedule', 'clock', `Evening smoke was queued: ${dev('i06').name} was still busy with Account regression`, 'hub', 47340], ['build', 'x', 'Build 409 failed its file check', 'hub', 180000], ['schedule', 'edit', 'Checkout regression moved from 13:00 to 14:00', 'a teammate', 260000]] : [['run', 'pulse', 'Install check started on iOS 15', 'a teammate', 40], ['run', 'check', 'Search smoke passed, 9 of 9', 'you', 4300], ['device', 'off', 'iOS 08 went offline', 'host-west', 8040], ['build', 'box', 'Build 413 uploaded for Android and iOS', 'pipeline', 2400], ['schedule', 'calendar', 'Nightly smoke fired on 6 devices', 'schedule', 14040], ['fleet', 'alert', 'host-west missed 3 heartbeats', 'hub', 2500], ['device', 'wrench', 'Android 21 put into maintenance', 'a teammate', 170000], ['build', 'x', 'Build 409 failed its file check', 'hub', 180000], ['schedule', 'edit', 'Checkout regression moved from 13:00 to 14:00', 'a teammate', 260000]];
V.activity = {
  title: 'Activity',
  render() {
    const list = ACTS.filter(a => S.ac === 'all' || a[0] === S.ac);
    return `<div class="head"><div><h1>Activity</h1><p class="sub">What happened in the lab, newest first.</p></div><div class="acts"><a class="btn" href="#/states">${I('list')}Empty, loading and error states</a></div></div>
<div class="toolbar"><div class="seg" role="group" aria-label="Kind">${['all', 'run', 'device', 'build', 'schedule', 'fleet'].map(k => `<button data-a="acF" data-v="${k}" aria-pressed="${S.ac === k}">${k === 'all' ? 'All' : k[0].toUpperCase() + k.slice(1) + 's'}</button>`).join('')}</div></div>
<section class="panel"><ul class="list">${list.map(a => `<li>${I(a[1])}<span class="grow">${a[2]}</span><span class="muted xs">${a[3]}</span><span class="muted xs nowrap num" style="width:6rem;text-align:right">${ago(a[4])}</span></li>`).join('')}</ul></section>`;
  },
};
A.acF = el => { S.ac = el.dataset.v; redraw(); };

/* ================= States gallery ================= */
V.states = {
  title: 'States', crumbs: () => [['Activity', '#/activity'], ['Empty, loading and error states']],
  render() {
    const P = Object.assign(planOf(sched('nightly')), { name: 'Nightly smoke' }), mk = (times, tail, forced, devs, meas) => { const Q = Object.assign({}, P, { times, devs: devs || P.devs, measured: meas !== false }), r = evaluate(Q, tail); return verdictHtml(Q, r, forced); };
    const mk1 = (id, times, forced, devs, meas) => { const Q = Object.assign(planOf(sched(id)), { name: sched(id).name, times, measured: meas !== false }); if (devs) Q.devs = devs; return verdictHtml(Q, evaluate(Q, true), forced); };
    const eight = REAL ? [['1. Clear', mk1('checkout', ['16:00'])], ['2. Clash', mk1('checkout', ['13:30'])], ['3. Tail risk (optional)', mk1('checkout', ['14:05'])], ['4. Not measured yet', mk1('checkout', ['16:00'], null, null, false)], ['5. Checking', mk1('checkout', ['16:00'], 'checking')], ['6. Couldn\'t check', mk1('checkout', ['16:00'], 'cantcheck')], ['7. Nothing picked', mk1('checkout', ['16:00'], null, [])], ['8. The device is offline, so it was not checked', mk1('checkout', ['16:00'], null, ['i08'])], ['9. Refused by the hub: under 30 minutes from another schedule', mk1('nightly', ['04:20'], null, ['a16'])]] : [['1. Clear', mk(['06:30', '21:15'], true)], ['2. Clash', mk(['13:30', '21:15'], true)], ['3. Tail risk (optional)', mk(['06:30', '21:45'], true)], ['4. Not measured yet', mk(['06:30'], true, null, null, false)], ['5. Checking', mk(['06:30'], true, 'checking')], ['6. Couldn\'t check', mk(['06:30'], true, 'cantcheck')], ['7. Nothing picked', mk(['06:30'], true, null, [])], ['8. Some devices not checked', mk(['06:30', '21:15'], true, null, P.devs.concat(['i08']))]];
    return `<div class="head"><div><h1>States</h1><p class="sub">Every state a screen can be in, side by side, so none is designed by accident.</p></div></div>
<section class="col"><div class="sec"><h2>The schedule verdict, all ${REAL ? 'nine' : 'eight'} states</h2></div><p class="muted">Each is produced by the same engine from real plan data, not drawn by hand. Colour is never the only cue: the count, the words, the icon and the border style all change.</p><div class="col">${eight.map(e => `<div class="col tight"><span class="xs muted">${e[0]}</span>${e[1].replace(/data-a="[^"]*"/g, 'disabled')}</div>`).join('')}</div></section>
<section class="col"><div class="sec"><h2>Status words and their marks</h2></div><div class="panel"><div class="auto sm">${(REAL ? ['available', 'smoke', 'inuse', 'offline', 'unreachable', 'queued', 'preparing', 'running', 'passed', 'failed', 'cancelled', 'broken', 'skipped', 'pending', 'done', 'error', 'clear', 'tail', 'clash', 'paused', 'verifying', 'verified', 'mismatch', 'stale'] : ['available', 'inuse', 'offline', 'maintenance', 'passed', 'failed', 'broken', 'skipped', 'running', 'queued', 'pending', 'cancelled', 'clear', 'clash', 'tail', 'paused', 'verified', 'verifying', 'mismatch', 'stale']).map(k => st(k)).join('')}</div><p class="xs muted">Broken (amber, triangle) means the test could not run. Failed (red, cross) means it ran and a check was wrong.</p></div></section>
<section class="col"><div class="sec"><h2>Empty, loading, error, blocked</h2></div><div class="auto">
<div class="empty">${I('device')}<h3>Empty, first use</h3><p>Says what will appear here and gives the one next step.</p><button class="btn primary sm" disabled>Primary action</button></div>
<div class="empty">${I('search')}<h3>Empty, filtered</h3><p>Says how many items the filter hides and offers to clear it.</p><button class="btn sm" disabled>Clear filters</button></div>
<div class="col">${skelRows(4)}<span class="xs muted">Loading: a skeleton the same shape as the content, shown only after 250 ms.</span></div>
<div class="col"><div class="callout bad">${I('alert')}<div class="col tight grow"><span class="strong">Couldn't load devices</span><span>The hub did not answer within 10 s.</span></div><button class="btn sm" disabled>${I('refresh')}Try again</button></div><span class="xs muted">Error: what failed, what is still true, one way forward.</span></div>
<div class="col"><div class="row wrap"><button class="btn primary" disabled>Save times</button><span class="st bad long">${I('alert')}${REAL ? 'Resolve the clash to save' : 'Resolve the clash on 3 devices to save'}</span></div><span class="xs muted">Blocked: a disabled button always has its reason beside it.</span></div>
<div class="col"><div class="callout ok">${I('check')}<span>All 3 agents are on 0.9.4. No runs were lost.</span></div><span class="xs muted">Success: says what is now true.</span></div></div></section>`;
  },
};
