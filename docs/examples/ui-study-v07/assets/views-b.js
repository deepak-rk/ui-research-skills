/* views-b.js: Runner, saved execution summary, Live runs, History, Run detail */
'use strict';

/* ---------- tag expressions: a real evaluator over the sample scenarios ---------- */
const FTAG = { 'Sign in': 'account', 'Search': 'search', 'Basket': 'basket', 'Checkout': 'checkout', 'Profile': 'account' };
SCEN.forEach((s, i) => { s.tags = [FTAG[s.feature], s.feature.toLowerCase().replace(' ', '')]; if (SNAMES[s.feature].indexOf(s.name) < 2) s.tags.push('smoke'); if (i === 13 || i === 31) s.tags.push('wip'); });
function tagMatch(expr) {
  const src = expr.trim(); if (!src) return { n: SCEN.length, feats: FEATURES.length };
  const toks = src.match(/@[\w-]+|\(|\)|\S+/g) || [], out = [];
  for (const t of toks) {
    if (t[0] === '@') out.push(`has("${t.slice(1).toLowerCase()}")`);
    else if (t === '(' || t === ')') out.push(t);
    else if (/^and$/i.test(t)) out.push('&&'); else if (/^or$/i.test(t)) out.push('||'); else if (/^not$/i.test(t)) out.push('!');
    else return { err: `Can't read “${t}”. Use @tags joined with and, or, not, and brackets.` };
  }
  let fn; try { fn = new Function('has', 'return (' + out.join(' ') + ');'); fn(() => true); } catch (e) { return { err: 'The expression is not complete. Example: @checkout and not @wip' }; }
  const hit = SCEN.filter(s => fn(t => s.tags.includes(t)));
  return { n: hit.length, feats: new Set(hit.map(s => s.feature)).size };
}

/* ================= Runner ================= */
S.rn = { plats: { Android: true, iOS: true }, vars: { Retail: true, Wholesale: false }, pick: 'any', devs: [], branch: 'release/4.2', suite: 'regression', tags: '@checkout and not @wip', refreshed: 12 };
const BRANCHES = [['release/4.2', 'Release 4.2.0', '1 d ago'], ['main', 'Fix receipt rounding for tips', '40 min ago'], ['feature/search-chips', 'Search chips: keep selection on back', '2 d ago']];
const EXECS = [
  { id: 'checkout', name: 'Checkout regression', targets: 'Android + iOS · Retail', branch: 'release/4.2', tags: '@checkout and not @wip', p: 36, f: 2, b: 1, s: 1, sched: 'checkout', live: 'r2041' },
  { id: 'smoke', name: 'Nightly smoke', targets: 'Android + iOS · Retail, Wholesale', branch: 'main', tags: '@smoke', p: 40, f: 0, b: 0, s: 0, sched: 'nightly' },
  { id: 'account', name: 'Account regression', targets: 'iOS · Retail', branch: 'main', tags: '@account', p: 31, f: 0, b: 9, s: 0, live: 'r2042' },
  { id: 'search', name: 'Search smoke', targets: 'Android · Retail', branch: 'feature/search-chips', tags: '@search and @smoke', p: 9, f: 0, b: 0, s: 0 },
];
const countBar = x => { const t = x.p + x.f + x.b + x.s || 1; return `<span class="row tight"><span class="hbar" style="grid-template-columns:5rem"><span class="stack" role="img" aria-label="${x.p} passed, ${x.f} failed, ${x.b} broken, ${x.s} skipped"><i class="p" style="width:${x.p / t * 100}%"></i><i class="f" style="width:${x.f / t * 100}%"></i><i class="b" style="width:${x.b / t * 100}%"></i><i class="k" style="width:${x.s / t * 100}%"></i></span></span><span class="num xs nowrap">${x.p}${x.f ? ` · ${x.f} failed` : ''}${x.b ? ` · ${x.b} broken` : ''}${x.s ? ` · ${x.s} skipped` : ''}</span></span>`; };
function fanOut() {
  const r = S.rn, ps = Object.keys(r.plats).filter(k => r.plats[k]), vs = Object.keys(r.vars).filter(k => r.vars[k]);
  if (!ps.length || !vs.length) return { n: 0, html: `<div class="callout warn" role="status">${I('alert')}<span>Pick at least one platform and one app variant.</span></div>` };
  const per = r.pick === 'pick' ? Math.max(1, r.devs.length) : 1, n = r.pick === 'pick' ? vs.length * r.devs.length : ps.length * vs.length;
  if (r.pick === 'pick' && !r.devs.length) return { n: 0, html: `<div class="callout warn" role="status">${I('alert')}<span>Pick at least one device, or let the hub choose a free one.</span></div>` };
  const free = p => DEVICES.filter(d => d.plat === p && d.state === 'available').length;
  let wait = 0; if (r.pick === 'any') ps.forEach(p => { wait += Math.max(0, vs.length - free(p)); });
  const m = tagMatch(r.tags), mins = m.err ? 0 : Math.round(m.n * 44 / 60);
  return { n, html: `<div class="callout info" role="status">${I('bolt')}<div class="col tight"><span class="strong">This starts ${plural(n, 'run')}: ${r.pick === 'pick' ? `${plural(r.devs.length, 'device')} × ${plural(vs.length, 'variant')}` : `${plural(ps.length, 'platform')} × ${plural(vs.length, 'variant')}, one free device each`}.</span><span>${wait ? `${n - wait} can start now; ${wait} will wait for a free device.` : 'All of them can start now.'}${m.err ? '' : ` Each takes about ${mins} min, from the last 10 runs of these scenarios.`}</span></div></div>` };
}
function tagPreview() { const m = tagMatch(S.rn.tags); return m.err ? `<span class="err" id="tagErr">${I('alert')}<span><span class="sr">Error:</span> ${esc(m.err)}</span></span>` : `<span class="hint" id="tagErr">Matches <span class="strong num">${m.n}</span> of ${SCEN.length} scenarios in ${plural(m.feats, 'feature')}.</span>`; }
V.runner = {
  title: 'Runner', demo: [['badconfig', 'Project file has an error']],
  render() {
    const r = S.rn, bad = demo() === 'badconfig', fo = fanOut(), br = BRANCHES.find(b => b[0] === r.branch), m = tagMatch(r.tags);
    const cb = (grp, k) => `<label class="check"><input type="checkbox" data-i="rnChk" data-v="${grp}:${k}" data-k="rn${grp}${k}" ${r[grp][k] ? 'checked' : ''} ${bad ? 'disabled' : ''}>${k}</label>`;
    const pickable = DEVICES.filter(d => r.plats[d.plat]);
    return `<div class="head"><div><h1>Runner</h1><p class="sub">Start a run now, or save it as an execution you can run again and schedule.</p></div></div>
${bad ? `<div class="callout bad" role="alert">${I('alert')}<div class="col tight grow"><span class="strong">The project file can't be read, so runs can't start</span><span><span class="mono">mobilehub.project.yaml</span>, line 14: <span class="mono">suites</span> must be a list, but a single word was found. Fix the file and it is picked up within a few seconds; nothing needs restarting.</span><pre class="code">13    automation:\n14      suites: regression      &lt;- expected a list, e.g. [smoke, regression]\n15      tagsDefault: "not @wip"</pre></div></div>` : `<details class="callout info"><summary class="row" style="cursor:pointer">${I('info')}<span>Platforms, variants, suites and default tags come from <span class="mono">mobilehub.project.yaml</span>. Show the part that is read.</span></summary><pre class="code" style="margin-top:var(--s3)">projects:\n  sample-shop:\n    platforms: [android, ios]\n    variants: [retail, wholesale]\n    automation:\n      suites: [smoke, regression, install, layout]\n      tagsDefault: "not @wip"</pre></details>`}
<section class="panel" aria-labelledby="newRunH"><div class="ph"><h2 id="newRunH">New run</h2></div>
<div class="form">
  <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="lab" style="padding:0;margin-bottom:var(--s2);font-weight:500">Platforms</legend><div class="row wrap">${cb('plats', 'Android')}${cb('plats', 'iOS')}</div></fieldset>
  <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="lab" style="padding:0;margin-bottom:var(--s2);font-weight:500">App variants</legend><div class="row wrap">${cb('vars', 'Retail')}${cb('vars', 'Wholesale')}</div></fieldset>
  <div class="field full"><span class="lab" id="devLab">Devices</span><div class="seg" role="group" aria-labelledby="devLab"><button data-a="rnPick" data-v="any" aria-pressed="${r.pick === 'any'}" ${bad ? 'disabled' : ''}>Any free device</button><button data-a="rnPick" data-v="pick" aria-pressed="${r.pick === 'pick'}" ${bad ? 'disabled' : ''}>Pick devices</button></div>
    ${r.pick === 'pick' ? `<div class="row wrap tight">${pickable.map(d => `<button class="btn sm" data-a="rnDev" data-v="${d.id}" aria-pressed="${r.devs.includes(d.id)}" ${d.state === 'offline' || d.state === 'maintenance' ? `disabled title="${ST[d.state][2]}"` : ''}>${r.devs.includes(d.id) ? I('check') : ''}${d.name}${d.state === 'inuse' ? ' · in use, will queue' : d.state !== 'available' ? ' · ' + ST[d.state][2].toLowerCase() : ''}</button>`).join('')}</div>` : `<span class="hint">The hub takes the first free device that matches each platform.</span>`}</div>
  <div class="field"><label for="rnBranch">Branch of the test code</label><div class="row tight"><select id="rnBranch" class="grow" data-i="rnSel" data-v="branch" ${bad ? 'disabled' : ''}>${BRANCHES.map(b => `<option${b[0] === r.branch ? ' selected' : ''}>${b[0]}</option>`).join('')}</select><button class="btn icon-btn" data-a="rnRefresh" aria-label="Refresh the branch list">${I('refresh')}</button></div><span class="hint">Latest: ${esc(br[1])}, ${br[2]}. List refreshed ${r.refreshed ? r.refreshed + ' min ago' : 'just now'}.</span></div>
  <div class="field"><label for="rnSuite">Suite</label><select id="rnSuite" data-i="rnSel" data-v="suite" ${bad ? 'disabled' : ''}>${['smoke', 'regression', 'install', 'layout'].map(s => `<option${s === r.suite ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
  <div class="field full"><label for="rnTags">Tags</label><input type="text" id="rnTags" data-i="rnTags" data-k="rnTags" value="${esc(r.tags)}" spellcheck="false" autocomplete="off" aria-describedby="tagErr" aria-invalid="${m.err ? 'true' : 'false'}" ${bad ? 'disabled' : ''}><span id="tagPrev">${tagPreview()}</span></div>
  <div class="full" id="fanOut">${fo.html}</div>
</div>
<div class="row wrap"><button class="btn primary" data-a="rnStart" id="rnStart" ${bad || !fo.n || m.err ? 'disabled' : ''}>${I('play')}<span id="rnStartL">Start ${plural(fo.n, 'run')}</span></button><button class="btn" data-a="soon" data-v="Saved as an execution" ${bad ? 'disabled' : ''}>Save as execution</button><button class="btn ghost" data-a="copy" data-what="API call" data-v='curl -X POST http://localhost:4000/api/executions -d {"branch":"${r.branch}","suite":"${r.suite}","tags":"${esc(r.tags)}"}'>${I('copy')}Copy as API call</button></div></section>
<section class="panel flush"><div class="ph"><h2>Saved executions</h2><span class="note">Each keeps its own results; running one never overwrites another</span></div><div class="scroll-x"><table class="tbl" style="min-width:820px"><thead><tr><th>Execution</th><th>Targets</th><th>Branch and tags</th><th>Last result</th><th>Now</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
${EXECS.map(x => { const lr = RUNS.find(q => q.id === x.live), sc = x.sched && sched(x.sched); return `<tr><th scope="row"><a href="#/execution/${x.id}">${esc(x.name)}</a></th><td>${x.targets}</td><td><span class="mono">${esc(x.branch)}</span><div class="xs muted mono">${esc(x.tags)}</div></td><td>${countBar(x)}</td><td>${lr ? `<a class="row tight" href="#/run/${lr.id}" style="font-weight:400">${phase(lr.done, lr.total)}<span class="num">${lr.done}/${lr.total}</span></a>` : ''}${sc ? `<a class="tag" href="#/schedule/${sc.id}" style="font-weight:400">${I('calendar')}${cadenceShort(sc)}</a>` : lr ? '' : '<span class="muted">Idle</span>'}</td><td><div class="row tight"><button class="btn sm" data-a="soon" data-v="${esc(x.name)} started">${I('play')}Run</button><button class="btn sm ghost" data-a="soon" data-v="Edit opens the same form, filled in">${I('edit')}Edit</button></div></td></tr>`; }).join('')}</tbody></table></div></section>`;
  },
};
const rnSoft = () => { const fo = fanOut(), m = tagMatch(S.rn.tags); part('fanOut', fo.html); part('tagPrev', tagPreview()); const b = $('#rnStart'); if (b) { b.disabled = !fo.n || !!m.err; part('rnStartL', `Start ${plural(fo.n, 'run')}`); } const t = $('#rnTags'); if (t) t.setAttribute('aria-invalid', m.err ? 'true' : 'false'); };
A.rnChk = el => { const [g, k] = el.dataset.v.split(':'); S.rn[g][k] = el.checked; if (g === 'plats') { S.rn.devs = S.rn.devs.filter(id => S.rn.plats[dev(id).plat]); redraw(); } else rnSoft(); };
A.rnPick = el => { S.rn.pick = el.dataset.v; redraw(); };
A.rnDev = el => { const id = el.dataset.v, i = S.rn.devs.indexOf(id); if (i < 0) S.rn.devs.push(id); else S.rn.devs.splice(i, 1); redraw(); };
A.rnSel = el => { S.rn[el.dataset.v] = el.value; redraw(); };
A.rnTags = el => { S.rn.tags = el.value; rnSoft(); };
A.rnRefresh = () => { S.rn.refreshed = 0; redraw(); toast('Branch list refreshed: 3 branches'); };
A.rnStart = () => { toast(`${plural(fanOut().n, 'run')} accepted (nothing real was started in this mock)`); go('#/live'); };

/* ================= Saved execution summary ================= */
V.execution = {
  title: 'Execution', crumbs: a => [['Runner', '#/runner'], [(EXECS.find(x => x.id === a[0]) || EXECS[0]).name]],
  render(a) {
    const x = EXECS.find(e => e.id === a[0]) || EXECS[0], t = x.p + x.f + x.b + x.s, ran = x.p + x.f + x.b;
    const bars = (title, rows) => `<section class="panel"><div class="ph"><h2>${title}</h2></div><div class="col tight">${rows.map(r => { const n = r[1] + r[2] + r[3] + r[4]; return `<div class="hbar"><span>${r[0]}</span><span class="stack" role="img" aria-label="${r[0]}: ${r[1]} passed, ${r[2]} failed, ${r[3]} broken, ${r[4]} skipped"><i class="p" style="width:${r[1] / n * 100}%"></i><i class="f" style="width:${r[2] / n * 100}%"></i><i class="b" style="width:${r[3] / n * 100}%"></i><i class="k" style="width:${r[4] / n * 100}%"></i></span><span class="num xs">${r[1]}/${n}</span></div>`; }).join('')}</div></section>`;
    return `<div class="head"><div><h1>${esc(x.name)}</h1><p class="sub">${x.targets} · <span class="mono">${esc(x.branch)}</span> · <span class="mono">${esc(x.tags)}</span></p></div><div class="acts"><button class="btn" data-a="soon" data-v="Edit opens the same form, filled in">${I('edit')}Edit</button><a class="btn" href="#/assistant/${x.sched || 'nightly'}">${I('calendar')}Schedule</a><button class="btn primary" data-a="soon" data-v="${esc(x.name)} started">${I('play')}Run now</button></div></div>
<div class="split r">
  <section class="lit" data-surface="alt"><div class="big num">${Math.round(x.p / t * 100)}%<small>passed</small></div><p class="strong">${x.p} of ${t} scenarios passed on the last run. ${ran} ran; ${x.s} ${x.s === 1 ? 'was' : 'were'} skipped.</p><p class="muted">“Ran” counts every scenario that started, whatever its result. It is not the same as passed.</p>
    <div class="legend" style="color:var(--muted)"><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect width="14" height="8" y="3" rx="2" fill="color-mix(in oklab, var(--ink) 45%, transparent)"/></svg>Passed ${x.p}</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect width="14" height="8" y="3" rx="2" fill="var(--danger)"/></svg>Failed ${x.f}</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect width="14" height="8" y="3" rx="2" fill="var(--warning)"/></svg>Broken ${x.b}</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="0.5" y="3.5" width="13" height="7" rx="2" fill="none" stroke="var(--muted)"/></svg>Skipped ${x.s}</span></div></section>
  <div class="col loose">${bars('By platform', [['Android', 19, 1, 0, 0], ['iOS', 17, 1, 1, 1]])}${bars('By feature', FEATURES.map(([f, n]) => { const ss = SCEN.filter(s => s.feature === f); return [f, ss.filter(s => s.status === 'passed').length, ss.filter(s => s.status === 'failed').length, ss.filter(s => s.status === 'broken').length, ss.filter(s => s.status === 'skipped').length]; }))}</div>
</div>
<section class="panel flush"><div class="ph"><h2>Runs of this execution</h2></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Run</th><th>Result</th><th>Scenarios</th><th class="r">Took</th><th>When</th></tr></thead><tbody>${HISTORY.filter(h => h.name === x.name).concat(HISTORY.slice(0, 2)).slice(0, 4).map(h => `<tr><th scope="row"><a href="#/run/${h.id}">${h.id}</a></th><td>${st(h.status)}</td><td>${countBar(h)}</td><td class="r num">${dur(h.secs)}</td><td class="muted">${h.at}</td></tr>`).join('')}</tbody></table></div></section>`;
  },
};

/* ================= Live runs ================= */
S.lv = { filter: 'all', follow: true };
const tailHtml = (r, n) => `<div class="term tail" aria-label="Last lines of the log for ${esc(r.name)}"><ol>${S.tails[r.id].slice(-(n || 5)).map((l, i, a) => `<li class="${l.lv}"><span class="ts">${clock(l.t)}</span><span class="lv">${l.lv}</span><span>${esc(l.m)}${i === a.length - 1 && r.status === 'running' ? ' <span class="caret" aria-hidden="true"></span>' : ''}</span></li>`).join('')}</ol></div>`;
function stageLine(r) { const at = STAGES.indexOf(r.stage); return `<ol class="row wrap tight xs" aria-label="Stages">${STAGES.slice(1).map((s, i) => { const k = i + 1; return `<li class="row tight ${k > at ? 'muted' : ''}">${k < at ? I('check') : k === at ? I('half') : I('ring')}<span class="${k === at ? 'strong' : ''}">${stageName(s)}</span>${i < STAGES.length - 2 ? `<span class="muted" aria-hidden="true">›</span>` : ''}</li>`; }).join('')}</ol>`; }
function liveCards() {
  const list = RUNS.filter(r => S.lv.filter === 'all' || r.status === S.lv.filter);
  if (demo() === 'empty' || !list.length) return `<div class="empty">${I('pulse')}<h2>Nothing is ${S.lv.filter === 'queued' ? 'queued' : 'running'}</h2><p>The next scheduled fire is Checkout regression at 14:00. You can start a run now.</p><a class="btn primary" href="#/runner">${I('play')}New run</a></div>`;
  return list.map(r => { const d = dev(r.dev), eta = r.done ? Math.round(r.elapsed / r.done * (r.total - r.done)) : 0; return `<article class="panel" aria-label="${esc(r.name)}"><div class="split" style="gap:var(--s4)">
<div class="col"><div class="row wrap"><a class="strong" href="#/run/${r.id}" style="font-size:var(--t-base);text-decoration:none">${esc(r.name)}</a>${st(runWord(r))}<span class="muted xs mono right">${r.id}</span></div>
<p class="xs muted"><a href="#/device/${d.id}">${d.name}</a> on ${host(d.host).name} · <span class="mono">${esc(r.branch)}</span> · build ${r.build} · started by ${r.by}</p>
${r.status === 'queued' ? `<div class="callout">${I('clock')}<div class="col tight"><span class="strong">Waiting: ${esc(r.wait)}</span><span class="xs muted">First in the queue. It starts by itself when the device is free, in about ${Math.max(1, Math.round((RUNS[0].total - RUNS[0].done) * 0.7))} min.</span></div></div>` : `<div class="row wrap" style="gap:var(--s6)"><span class="row"><span class="big num" style="font-size:var(--t-3xl)">${r.done}<small style="font-size:var(--t-base)">/ ${r.total}</small></span></span><span class="col tight xs"><span>${r.fails ? st('failed', plural(r.fails, 'failure') + ' so far') : st('passed', 'No failures so far')}</span><span class="muted num">${dur(r.elapsed)} in${eta ? ` · about ${dur(eta)} left` : ''}</span></span></div>${stageLine(r)}`}
<div class="row wrap tight" style="margin-top:auto"><a class="btn sm" href="#/run/${r.id}">Open</a><a class="btn sm" href="#/run/${r.id}/cinema">${I('film')}Watch</a><button class="btn sm ghost" data-a="copy" data-v="http://localhost:5173/#/run/${r.id}" data-what="Run link">${I('link')}Copy link</button><button class="btn sm danger right" data-a="stopRun" data-v="${r.id}">${I('stop')}${r.status === 'queued' ? 'Cancel' : 'Stop'}</button></div></div>
${tailHtml(r)}</div></article>`; }).join('');
}
V.live = {
  title: 'Live runs', demo: [['empty', 'Nothing running']],
  render() {
    const n = k => RUNS.filter(r => r.status === k).length, f = S.lv.filter;
    return `<div class="head"><div><h1>Live runs</h1><p class="sub">Each run keeps its own last five log lines beside it.</p></div><div class="acts"><a class="btn primary" href="#/runner">${I('play')}New run</a></div></div>
<div class="toolbar"><div class="seg" role="group" aria-label="Filter">${[['all', 'All', RUNS.length], ['running', 'Running', n('running')], ['queued', 'Queued', n('queued')]].map(o => `<button data-a="lvF" data-v="${o[0]}" aria-pressed="${f === o[0]}">${o[1]} <span class="num muted">${o[2]}</span></button>`).join('')}</div><span class="muted xs right">Finished runs move to <a href="#/history">History</a>. Today: 2 passed, 0 failed.</span></div>
<div class="col" id="liveCards">${liveCards()}</div>`;
  },
  live() { if (demo() === 'default') part('liveCards', liveCards()); },
};
A.lvF = el => { S.lv.filter = el.dataset.v; redraw(); };
A.stopRun = el => { const r = RUNS.find(x => x.id === el.dataset.v), q = r.status === 'queued'; dialog(`${q ? 'Cancel' : 'Stop'} ${esc(r.name)}?`, `<p>${q ? 'It leaves the queue. Nothing has run yet.' : `${r.done} of ${r.total} scenarios are done and their results are kept. The rest are marked “not run”. ${dev(r.dev).name} is freed in a few seconds.`}</p>`, `<button class="btn" data-a="closeDlg">Keep ${q ? 'it queued' : 'running'}</button><button class="btn danger" data-a="didConfirm" data-v="${q ? 'Cancelled' : 'Stopped'} ${esc(r.name)}">${I('stop')}${q ? 'Cancel' : 'Stop'} ${esc(r.name)}</button>`); };

/* ================= History ================= */
S.hs = { q: '', status: 'all', cmp: [] };
function histRows() {
  const q = S.hs.q.trim().toLowerCase(), list = HISTORY.filter(r => (S.hs.status === 'all' || r.status === S.hs.status) && (!q || [r.id, r.name, r.branch, r.by].join(' ').toLowerCase().includes(q)));
  const live = S.hs.status === 'all' && !q ? RUNS.filter(r => r.status === 'running').map(r => `<tr><td></td><th scope="row"><a href="#/run/${r.id}">${esc(r.name)}</a><div class="xs muted mono">${r.id}</div></th><td class="mono">${esc(r.branch)}</td><td>${st(runWord(r))}</td><td><span class="row tight">${phase(r.done, r.total)}<span class="num xs">${r.done} of ${r.total} done</span></span></td><td class="r num">${dur(r.elapsed)}</td><td>${r.by}</td><td class="muted">now</td></tr>`).join('') : '';
  if (!list.length && !live) return `<tr><td colspan="8"><div class="empty" style="border:0">${I('search')}<h2>No run matches</h2><p>Try a run id, a name or a branch.</p></div></td></tr>`;
  return live + list.map(r => `<tr class="${S.hs.cmp.includes(r.id) ? 'sel' : ''}"><td><label class="check"><input type="checkbox" data-i="hsCmp" data-v="${r.id}" data-k="cmp${r.id}" ${S.hs.cmp.includes(r.id) ? 'checked' : ''} ${S.hs.cmp.length >= 2 && !S.hs.cmp.includes(r.id) ? 'disabled' : ''}><span class="sr">Compare ${r.id}</span></label></td><th scope="row"><a href="#/run/${r.id}">${esc(r.name)}</a><div class="xs muted mono">${r.id}</div></th><td class="mono">${esc(r.branch)}</td><td>${st(r.status)}${REAL && r.kind && r.kind !== 'test' ? `<div class="xs muted">${KIND[r.kind]}</div>` : ''}</td><td>${countBar(r)}</td><td class="r num">${dur(r.secs)}</td><td>${r.by}${r.devs > 1 ? `<div class="xs muted">${r.devs} devices</div>` : ''}${REAL && r.dev ? `<div class="xs muted">${esc(dev(r.dev).name)}</div>` : ''}</td><td class="muted nowrap">${r.at}</td></tr>`).join('');
}
function cmpPanel() {
  const c = S.hs.cmp; if (c.length < 2) return c.length ? `<div class="callout info" role="status">${I('info')}<span>Tick one more run to compare it with ${c[0]}.</span><button class="btn sm right" data-a="hsClear">Clear</button></div>` : '';
  const [a, b] = c.map(id => HISTORY.find(r => r.id === id)), dp = (b.p / (b.p + b.f + b.b + b.s) - a.p / (a.p + a.f + a.b + a.s)) * 100, dt = b.secs - a.secs;
  return `<section class="panel" role="status" aria-label="Comparison"><div class="ph"><h2>${a.id} against ${b.id}</h2><button class="btn sm right" data-a="hsClear">Clear</button></div>
<div class="auto sm"><div class="col tight"><span class="muted xs">Pass rate</span><span class="strong num">${dp === 0 ? 'Same' : (dp > 0 ? '+' : '−') + Math.abs(dp).toFixed(0) + ' points'}</span></div><div class="col tight"><span class="muted xs">Time</span><span class="strong num">${dt === 0 ? 'Same' : (dt > 0 ? '+' : '−') + dur(Math.abs(dt))}</span></div><div class="col tight"><span class="muted xs">Failing only in ${a.id}</span><span class="strong num">${a.f + a.b}</span></div><div class="col tight"><span class="muted xs">Failing only in ${b.id}</span><span class="strong num">${b.f + b.b}</span></div></div>
<p class="xs muted">The comparison is by scenario name. A scenario that exists in only one run is listed as “only in”.</p></section>`;
}
V.history = {
  title: 'History',
  render() {
    return `<div class="head"><div><h1>History</h1><p class="sub">Every run, newest first. Tick two to compare them.</p></div></div>
<div class="toolbar"><label class="search grow" style="max-width:22rem">${I('search')}<span class="sr">Search runs</span><input type="search" data-i="hsQ" data-k="hsQ" value="${esc(S.hs.q)}" placeholder="Run id, name, branch or person" spellcheck="false"></label><div class="seg" role="group" aria-label="Result">${(REAL ? ['all', 'passed', 'failed', 'cancelled'] : ['all', 'passed', 'failed', 'broken', 'cancelled']).map(s => `<button data-a="hsS" data-v="${s}" aria-pressed="${S.hs.status === s}">${s === 'all' ? 'All' : ST[s][2]}</button>`).join('')}</div></div>
<div id="hsCmp">${cmpPanel()}</div>
<div class="panel flush scroll-x"><table class="tbl" style="min-width:860px"><thead><tr><th><span class="sr">Compare</span></th><th>Run</th><th>Branch</th><th>Result</th><th>Scenarios</th><th class="r">Took</th><th>Started by</th><th>When</th></tr></thead><tbody id="hsRows">${histRows()}</tbody></table></div>
<p class="xs muted">Broken means the test could not run (for example the device did not answer). Failed means it ran and a check was wrong. They are counted apart.${REAL ? ' A failed run also says what failed: the tests, the lab or the setup. Only failed tests count against the pass rate.' : ''}</p>`;
  },
};
A.hsQ = el => { S.hs.q = el.value; part('hsRows', histRows()); };
A.hsS = el => { S.hs.status = el.dataset.v; redraw(); };
A.hsCmp = el => { const id = el.dataset.v, i = S.hs.cmp.indexOf(id); if (el.checked && i < 0) S.hs.cmp.push(id); if (!el.checked && i >= 0) S.hs.cmp.splice(i, 1); redraw(); };
A.hsClear = () => { S.hs.cmp = []; redraw(); };

/* ================= Run detail ================= */
S.rt = { filter: 'all', q: '', open: null, lv: 'all', lq: '', wrap: false, page: null, hit: null, follow: true, cs: 's23', frame: null };
const PAGE = 100;
function runInfo(id) {
  const l = RUNS.find(r => r.id === id); if (l) return Object.assign({ live: true }, l);
  const h = HISTORY.find(r => r.id === id) || HISTORY[2]; return Object.assign({ live: false, dev: 'a07', build: 412, suite: 'regression', tags: '@checkout and not @wip', total: h.p + h.f + h.b + h.s }, h);
}
function scenFor(run) {
  if (run.diedAt) return [];
  if (run.live) return SCEN.slice(0, run.total).map((s, i) => Object.assign({}, s, { status: i < run.done ? (run.fails && i === 7 ? 'failed' : 'passed') : i === run.done && run.stage === 'executing' ? 'running' : 'pending' }));
  if (run.status === 'passed') return SCEN.slice(0, run.total).map(s => Object.assign({}, s, { status: 'passed' }));
  return SCEN;
}
const LOG = (() => {
  const g = rng(99), out = []; let t = 14 * 3600, si = 0;
  const marks = { 238: 's23', 328: 's32', 333: 's33' };
  for (let n = 1; n <= 412; n++) {
    t += 1 + Math.floor(g() * 9);
    let lv = 'INFO', m;
    if (marks[n]) { lv = 'ERROR'; m = FAIL[marks[n]].msg; }
    else if (n % 10 === 1 && si < SCEN.length) { m = `Scenario: ${SCEN[si].name}  [${SCEN[si].feature}]`; si++; }
    else { const r = g(); lv = r > 0.95 ? 'WARN' : r < 0.12 ? 'DEBUG' : 'INFO'; m = lv === 'WARN' ? 'Element "pay-now" took 2,140 ms to appear' : lv === 'DEBUG' ? `POST /session/3f/element  ->  200 in ${Math.floor(g() * 400)} ms` : LOGMSG[Math.floor(g() * LOGMSG.length)]; }
    out.push({ n, t, lv, m });
  }
  return out;
})();
/* The stages of one run, in order: { key, name, k (its state), took (seconds), note }. v06's lab has four stages and each is done, running or
   not started. The real shape has six, and a stage can also be skipped, or be the one where the run stopped. */
function stageRows(run, sc) {
  const keys = STAGES.slice(1), at = run.live ? STAGES.indexOf(run.stage) - 1 : run.diedAt ? keys.indexOf(run.diedAt) : keys.length;
  if (!REAL) return keys.map((sg, i) => { const k = i < at ? 'passed' : i === at ? 'running' : 'pending'; return { key: sg, name: sg, k, took: [4, 21, run.live ? run.elapsed : run.secs - 40, 9][i], note: ['Build ' + run.build + ' was already cached on the host', 'Installed and launched once', k === 'running' ? `${run.done} of ${run.total} scenarios` : !run.live ? `${sc.length} scenarios` : '', k === 'passed' ? 'Report and frames stored' : ''][i] }; });
  const fresh = run.build === 413; let before = 0;   /* nothing is cached yet for a build that has just arrived, so that stage is skipped */
  return keys.map((sg, i) => {
    const k = i > at ? 'pending' : i === at ? (run.live ? 'running' : 'error') : sg === 'restoring' && fresh ? 'skipped' : 'done';
    const usual = { pulling: 4, restoring: 11, installing: 21, preflight: 6, executing: run.live ? 0 : Math.max(1, run.secs - 51), reporting: 9 }[sg];
    const took = k === 'running' || k === 'error' ? Math.max(1, (run.live ? run.elapsed : run.secs) - before) : k === 'done' ? usual : 0; before += k === 'done' ? usual : 0;
    const note = k === 'pending' ? '' : { pulling: 'Test code at 8d2a1c9', restoring: k === 'skipped' ? 'Nothing is cached for this build yet' : 'Dependencies came from the cache on the host', installing: k === 'error' ? run.err : k === 'running' ? `Build ${run.build}` : `Build ${run.build} installed`, preflight: k === 'running' ? 'Starting the app once' : 'The app starts and reaches its first screen', executing: k === 'running' ? `${run.done} of ${run.total} scenarios` : `${sc.length} scenarios`, reporting: k === 'running' ? 'Writing the report' : 'Report and frames stored' }[sg];
    return { key: sg, name: STAGE_LABEL[sg], k, took, note };
  });
}
const stageTable = rows => rows.map(r => `<tr><th scope="row"${REAL ? '' : ' style="text-transform:capitalize"'}>${REAL ? r.name[0].toUpperCase() + r.name.slice(1) : r.name}</th><td>${st(r.k, r.k === 'passed' ? 'Done' : undefined)}</td><td class="r num">${r.k === 'pending' || r.k === 'skipped' ? '' : dur(r.took)}</td><td class="muted">${r.note}</td></tr>`).join('');
/* A run that stopped before any test started (real shape only). There are no scenarios to draw, so the page is about the stage it stopped at. */
function runStopped(run, d, tab, a) {
  const rows = stageRows(run, []), at = rows.findIndex(r => r.k === 'error'), bad = rows[at];
  if (tab === 'log' && a[2] && S.rt.hit !== +a[2]) { S.rt.hit = +a[2]; S.rt.page = Math.floor((+a[2] - 1) / PAGE); S.rt.lv = 'all'; S.rt.lq = ''; S.rt.follow = false; setTimeout(logToHit, 0); }
  const strip = `<ol class="row wrap tight xs" aria-label="Stages">${rows.map((r, i) => `<li class="row tight ${r.k === 'pending' ? 'muted' : ''}"><span class="st ${ST[r.k][0]}">${I(ST[r.k][1])}<span class="sr">${ST[r.k][2]}:</span></span><span class="${r.k === 'error' ? 'strong' : ''}">${r.name}</span>${i < rows.length - 1 ? `<span class="muted" aria-hidden="true">›</span>` : ''}</li>`).join('')}</ol>`;
  const body = tab === 'log' ? `<div id="rtLog" class="col">${logView(run)}</div>` : `<div class="split r"><section class="lit" data-surface="alt"><div class="big num">${at + 1}<small>of ${rows.length} stages reached</small></div><p class="strong">${at} finished, then “${bad.name}” failed after ${dur(bad.took)}.</p><p class="muted">The run took ${dur(run.secs)} in all. No test started, so there are no results to show.</p></section>
<section class="panel"><dl class="kv"><dt>Device</dt><dd><a href="#/device/${d.id}">${esc(d.name)}</a> · ${d.plat} ${d.os} · ${host(d.host).name}</dd><dt>Build</dt><dd><a href="#/build/${run.build}-${d.plat}">${run.build}</a> · Sample Shop ${run.build === 413 ? '4.2.1' : '4.2.0'}</dd><dt>Test code</dt><dd><span class="mono">${esc(run.branch)}</span> <span class="mono muted">8d2a1c9</span></dd><dt>Started</dt><dd>${run.at} by ${run.by}</dd></dl></section></div>
<section class="panel flush"><div class="ph"><h2>Stages</h2></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Stage</th><th>State</th><th class="r">Took</th><th>Note</th></tr></thead><tbody>${stageTable(rows)}</tbody></table></div></section>`;
  return `<div class="head"><div><h1 class="row wrap">${esc(run.name)} ${st(run.status)} <span class="tag">${KIND[run.kind] || 'Stopped early'}</span></h1><p class="sub"><span class="mono">${run.id}</span> · ${esc(d.name)} · <span class="mono">${esc(run.branch)}</span> · build ${run.build}</p></div><div class="acts"><button class="btn" data-a="copy" data-v="http://localhost:5173/#/run/${run.id}" data-what="Link to this run">${I('link')}Copy link</button><button class="btn primary" data-a="soon" data-v="Re-running ${esc(run.name)}">${I('refresh')}Run again</button></div></div>
<div class="callout bad" role="alert">${I('x')}<div class="col tight grow"><span class="strong">Stopped at “${bad.name}”, stage ${at + 1} of ${rows.length}. No test started.</span><span>${esc(run.err)}</span>${run.kind && run.kind !== 'test' ? `<span class="xs muted">That is a ${KIND[run.kind].toLowerCase()}, not a failing test, so this run does not count against the pass rate.</span>` : ''}</div></div>
<section class="panel" aria-label="Shape of the run"><div id="rtSpec">${strip}</div></section>
<div class="tabs" role="tablist" aria-label="Run sections">${[['overview', 'Overview'], ['log', 'Log']].map(t => `<button role="tab" data-a="rtTab" data-v="${run.id}/${t[0]}" aria-selected="${(tab === 'log' ? 'log' : 'overview') === t[0]}">${t[1]}</button>`).join('')}</div>
<div role="tabpanel" class="col loose">${body}</div>`;
}
function spectrum(run, sc) {
  const max = Math.max(...sc.map(s => s.secs));
  return `<div class="spectrum" role="group" aria-label="Scenarios in run order; height is duration">${sc.map(s => `<button class="${s.status}" style="height:${s.status === 'pending' ? 18 : Math.max(14, s.secs / max * 100)}%" data-a="rtOpen" data-v="${s.id}" aria-pressed="${S.rt.open === s.id}" aria-label="${s.n + 1}. ${esc(s.name)}: ${ST[s.status][2].toLowerCase()}${s.status === 'pending' ? '' : ', ' + s.secs + ' s'}" title="${s.n + 1}. ${esc(s.name)} · ${ST[s.status][2]}${s.status === 'pending' ? '' : ' · ' + s.secs + ' s'}"></button>`).join('')}</div>
<div class="legend"><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="4" y="2" width="6" height="12" fill="var(--mark-passed)"/></svg>Passed</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="1.8" r="1.8" fill="var(--danger)"/><rect x="4" y="5" width="6" height="9" fill="var(--danger)"/></svg>Failed: a dot over the bar</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="4.5" y="2.5" width="5" height="11" fill="none" stroke="var(--warning)"/><path d="M5 12l4-4M5 8l4-4" stroke="var(--warning)"/></svg>Broken</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="4.5" y="2.5" width="5" height="11" fill="none" stroke="var(--muted)" stroke-dasharray="2 2"/></svg>Skipped</span>${run.live ? `<span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="4" y="2" width="6" height="12" fill="var(--accent)"/></svg>Running now</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="4" y="10" width="6" height="4" fill="color-mix(in oklab, var(--ink) 12%, transparent)"/></svg>Not started</span>` : ''}<span>One bar per scenario, in run order. Taller is slower.</span></div>`;
}
function stepsHtml(run, s) {
  const steps = s.status === 'running' ? [['Given', 'a signed-in user with one item in the basket', 3.2, 'passed'], ['When', 'the user changes the quantity to 3', 0, 'running'], ['Then', 'the basket total is updated', 0, 'pending']] : (s.status === 'passed' ? STEPS.default : STEPS[s.id] || STEPS.default);
  const f = s.status === 'failed' || s.status === 'broken' ? (FAIL[s.id] || { line: 78, msg: 'Expected text "1" but found "0".', where: 'search.steps: line 58', shot: true }) : null;
  return `<ol class="steps mono xs">${steps.map(p => { const k = p[3] || 'passed'; return `<li class="${k}"><span class="st ${ST[k][0]}">${I(ST[k][1])}<span class="sr">${ST[k][2]}</span></span><span class="kw">${p[0]}</span><span>${esc(p[1])}</span><span class="muted num">${k === 'running' ? 'now' : k === 'pending' || k === 'skipped' ? '' : p[2].toFixed(1) + ' s'}</span></li>`; }).join('')}</ol>
${s.id === 's23' && !run.live ? `<details class="xs"><summary class="muted">Data used by this scenario</summary><div class="scroll-x" style="margin-top:var(--s2)"><table class="tbl"><thead><tr><th>item</th><th class="r">quantity</th><th class="r">price</th></tr></thead><tbody><tr><td>Canvas tote</td><td class="r num">1</td><td class="r num">18.00</td></tr></tbody></table></div></details>` : ''}
${f ? `<div class="callout ${s.status === 'broken' ? 'warn' : 'bad'}">${I(s.status === 'broken' ? 'alert' : 'x')}<div class="col tight grow"><span class="strong">${s.status === 'broken' ? 'Could not run' : 'Check failed'}</span><span class="mono xs">${esc(f.msg)}</span><span class="xs muted">${esc(f.where)}</span><div class="row wrap tight"><button class="btn sm" data-a="rtLine" data-v="${f.line}">${I('term')}Open log at line ${f.line}</button>${f.shot ? `<button class="btn sm" data-a="rtCine" data-v="${s.id}">${I('film')}See the screen at this step</button>` : `<span class="xs muted">No screen was captured: the session never started.</span>`}</div></div></div>` : ''}
${s.status === 'running' ? `<p class="xs muted">Steps appear as the runner reports them, not when the suite ends.</p>` : ''}`;
}
function scenList(run, sc) {
  const f = S.rt, q = f.q.trim().toLowerCase(), list = sc.filter(s => (f.filter === 'all' || s.status === f.filter) && (!q || (s.name + ' ' + s.feature).toLowerCase().includes(q)));
  if (!list.length) return `<div class="empty" style="border:0">${I('search')}<h2>No scenario matches</h2><p>${sc.length} scenarios are hidden by the filter.</p></div>`;
  return [...new Set(list.map(s => s.feature))].map(feat => { const g = list.filter(s => s.feature === feat); return `<section><div class="sec" style="padding:var(--s3) var(--s4) var(--s1)"><h3>${feat}</h3><span class="n num xs">${g.filter(s => s.status === 'passed').length} of ${g.length} passed</span></div>${g.map(s => `<div class="scn" data-open="${f.open === s.id ? 1 : 0}" id="scn-${s.id}"><button data-a="rtOpen" data-v="${s.id}" data-k="row${s.id}" aria-expanded="${f.open === s.id}">${I(f.open === s.id ? 'chevd' : 'chevr')}<span class="st ${ST[s.status][0]}">${I(ST[s.status][1])}</span><span class="nm">${esc(s.name)}</span><span class="xs muted">${ST[s.status][2]}</span><span class="num muted xs" style="width:3.5rem;text-align:right">${s.status === 'pending' || s.status === 'skipped' ? '' : s.status === 'running' ? 'now' : s.secs + ' s'}</span></button>${f.open === s.id ? `<div class="body">${stepsHtml(run, s)}</div>` : ''}</div>`).join('')}</section>`; }).join('');
}
function logView(run) {
  const f = S.rt, q = f.lq.trim().toLowerCase(), all = run.live ? LOG.slice(0, 60 + run.done * 6 + S.tick % 6) : LOG;
  const list = all.filter(l => (f.lv === 'all' || l.lv === f.lv || (f.lv === 'WARN' && l.lv === 'ERROR')) && (!q || l.m.toLowerCase().includes(q)));
  const pages = Math.max(1, Math.ceil(list.length / PAGE)), page = Math.min(pages - 1, f.page == null || (run.live && f.follow) ? (run.live ? pages - 1 : 0) : f.page), rows = list.slice(page * PAGE, page * PAGE + PAGE);
  const hi = m => q ? esc(m).replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>') : esc(m);
  return `<div class="toolbar"><div class="seg" role="group" aria-label="Level">${[['all', 'All'], ['WARN', 'Warnings and errors'], ['ERROR', 'Errors']].map(o => `<button data-a="rtLv" data-v="${o[0]}" aria-pressed="${f.lv === o[0]}">${o[1]}</button>`).join('')}</div>
<label class="search grow" style="max-width:18rem">${I('search')}<span class="sr">Search the log</span><input type="search" data-i="rtLq" data-k="rtLq" value="${esc(f.lq)}" placeholder="Find in log" spellcheck="false"></label>
<label class="check"><input type="checkbox" data-i="rtWrap" data-k="rtWrap" ${f.wrap ? 'checked' : ''}>Wrap lines</label>
${run.live ? `<button class="btn sm right" data-a="rtFollow" aria-pressed="${f.follow}">${I(f.follow ? 'pause' : 'play')}${f.follow ? 'Following the end' : 'Follow the end'}</button>` : `<button class="btn sm right" data-a="rtLine" data-v="238">${I('alert')}First failure, line 238</button>`}</div>
${list.length ? `<div class="term${f.wrap ? ' wrap' : ''}" style="max-height:60dvh" tabindex="0" id="logBox" aria-label="Run log"><ol>${rows.map(l => `<li class="${l.lv}${f.hit === l.n ? ' hit' : ''}" id="L${l.n}"><a class="ln" href="#/run/${run.id}/log/${l.n}" aria-label="Line ${l.n}">${l.n}</a><span class="ts">${clock(l.t)}</span><span class="lv">${l.lv}</span><span>${hi(l.m)}</span></li>`).join('')}${run.live && f.follow && page === pages - 1 ? `<li><span class="ln"></span><span></span><span></span><span><span class="caret" aria-hidden="true"></span></span></li>` : ''}</ol></div>
<div class="row wrap"><span class="muted xs num">Lines ${rows[0].n}–${rows[rows.length - 1].n} · ${list.length === all.length ? `${all.length.toLocaleString('en')} in all` : `${list.length} of ${all.length} match`}</span><span class="right row tight wrap"><button class="btn sm" data-a="rtPage" data-v="${page - 1}" ${page <= 0 ? 'disabled' : ''}>Earlier</button><span class="xs num muted">Page ${page + 1} of ${pages}</span><button class="btn sm" data-a="rtPage" data-v="${page + 1}" ${page >= pages - 1 ? 'disabled' : ''}>Later</button><button class="btn sm ghost" data-a="copy" data-v="http://localhost:5173/#/run/${run.id}/log/${f.hit || rows[0].n}" data-what="Link to line ${f.hit || rows[0].n}">${I('link')}Copy link to line ${f.hit || rows[0].n}</button></span></div>` : `<div class="empty">${I('search')}<h2>No line matches</h2><p>Nothing in ${all.length} lines contains “${esc(f.lq)}” at this level.</p></div>`}`;
}
function cinema(run, sc) {
  if (demo() === 'cineLoading') return `<div class="split r" aria-busy="true"><div class="frame"><div class="scr"><div class="body"><div class="skel" style="height:20px;width:60%"></div><div class="skel" style="height:64px"></div><div class="skel" style="height:64px"></div><span class="cap">Loading frames…</span></div></div></div>${skelRows(6)}</div>`;
  const f = S.rt, pool = run.live ? sc.filter(s => s.status === 'running' || s.status === 'failed') : sc.filter(s => s.status !== 'passed' && s.status !== 'skipped'), cur = sc.find(s => s.id === f.cs && s.status !== 'pending') || pool[0] || sc[0];
  const steps = cur.status === 'running' ? [['Given', 'a signed-in user with one item in the basket'], ['When', 'the user changes the quantity to 3'], ['Then', 'the basket total is updated']] : (STEPS[cur.id] || STEPS.default), total = run.live ? Math.round(run.elapsed / 5) : Math.round(run.secs / 5), failAt = Math.round(total * 0.62);
  const frame = f.frame == null ? (run.live ? total : failAt) : Math.min(total, f.frame), stepI = Math.min(steps.length - 1, Math.floor(frame / total * steps.length * 0.999)), isFail = !run.live && Math.abs(frame - failAt) < 2 && FAIL[cur.id];
  return `<div class="split r"><div class="col"><div class="frame"><div class="scr"><div class="bar"><span class="num">${clock(14 * 3600 + frame * 5).slice(0, 5)}</span><span>${run.live && f.frame == null ? 'Live' : 'Frame ' + frame}</span></div><div class="body"><div class="blk t"></div><div class="blk c"></div><div class="blk c${isFail ? ' hl' : ''}"></div><div class="blk b"></div><span class="cap">${isFail ? 'The marked area is where the step looked for “order-confirmation”' : 'Drawn placeholder for the recorded screen'}</span></div></div></div>
<label class="col tight"><span class="row wrap xs"><span class="muted">Frame <span class="num">${frame}</span> of <span class="num">${total}</span> · <span class="num">${dur(frame * 5)}</span> into the run</span>${run.live ? `<button class="btn sm right" data-a="rtFrame" data-v="live" aria-pressed="${f.frame == null}">${I('dot')}Live</button>` : `<button class="btn sm right" data-a="rtFrame" data-v="${failAt}">${I('alert')}Jump to the failure</button>`}</span><input type="range" min="0" max="${total}" value="${frame}" data-c="rtScrub" data-k="rtScrub" aria-label="Scrub through the recording" style="width:100%;accent-color:var(--accent)"></label>
<p class="xs muted">One frame every 5 s, kept for the whole run. Past an hour, older frames are thinned to one every 30 s rather than cut off.</p></div>
<div class="col"><div class="field"><label for="cineS">Scenario</label><select id="cineS" data-i="rtCs">${(pool.length ? pool : sc.slice(0, 5)).map(s => `<option value="${s.id}"${s.id === cur.id ? ' selected' : ''}>${s.n + 1}. ${esc(s.name)} (${ST[s.status][2].toLowerCase()})</option>`).join('')}</select></div>
<ol class="list">${steps.map((p, i) => { const k = p[3] || (cur.status === 'running' ? (i < stepI ? 'passed' : i === stepI ? 'running' : 'pending') : 'passed'); return `<li${i === stepI ? ' style="background:var(--accent-tint);margin-inline:calc(var(--s2) * -1);padding-inline:var(--s2);border-radius:var(--r-sm)"' : ''}><span class="st ${ST[k][0]}">${I(ST[k][1])}</span><span class="mono xs grow"><span class="muted strong">${p[0]}</span> ${esc(p[1])}</span>${i === stepI ? `<span class="tag accent">On screen</span>` : ''}</li>`; }).join('')}</ol>
${FAIL[cur.id] && !run.live ? `<button class="btn sm" data-a="rtLine" data-v="${FAIL[cur.id].line}" style="align-self:flex-start">${I('term')}Open log at line ${FAIL[cur.id].line}</button>` : ''}</div></div>`;
}
V.run = {
  title: 'Run', demo: [['cineLoading', 'Cinema loading']],
  crumbs: a => { const r = runInfo(a[0]); return [[r.live ? 'Live runs' : 'History', r.live ? '#/live' : '#/history'], [`${r.name} · ${r.id}`]]; },
  render(a) {
    const run = runInfo(a[0]), tab = a[1] || 'overview', sc = scenFor(run), d = dev(run.dev), cnt = k => sc.filter(s => s.status === k).length;
    if (run.diedAt) return runStopped(run, d, tab, a);
    if (tab === 'log' && a[2] && S.rt.hit !== +a[2]) { S.rt.hit = +a[2]; S.rt.page = Math.floor((+a[2] - 1) / PAGE); S.rt.lv = 'all'; S.rt.lq = ''; S.rt.follow = false; setTimeout(logToHit, 0); }
    const done = sc.filter(s => !['pending', 'running'].includes(s.status)).length, firstFail = sc.find(s => s.status === 'failed' || s.status === 'broken');
    const tabs = [['overview', 'Overview'], ['scenarios', 'Scenarios', sc.length], ['log', 'Log'], ['cinema', 'Cinema']];
    let body;
    if (tab === 'scenarios') body = `<div class="toolbar"><div class="seg" role="group" aria-label="Filter by result">${[['all', 'All', sc.length], ['failed', 'Failed', cnt('failed')], ['broken', 'Broken', cnt('broken')], ['skipped', 'Skipped', cnt('skipped')], ['passed', 'Passed', cnt('passed')], ...(run.live ? [['pending', 'Not started', cnt('pending')]] : [])].map(o => `<button data-a="rtF" data-v="${o[0]}" aria-pressed="${S.rt.filter === o[0]}">${o[1]} <span class="num muted">${o[2]}</span></button>`).join('')}</div><label class="search grow" style="max-width:18rem">${I('search')}<span class="sr">Search scenarios</span><input type="search" data-i="rtQ" data-k="rtQ" value="${esc(S.rt.q)}" placeholder="Scenario or feature" spellcheck="false"></label></div><h2 class="sr">Scenarios, by feature</h2><div class="panel flush" id="rtScen">${scenList(run, sc)}</div>`;
    else if (tab === 'log') body = `<div id="rtLog" class="col">${logView(run)}</div>`;
    else if (tab === 'cinema') body = `<div id="rtCine">${cinema(run, sc)}</div>`;
    else body = `${!run.live && firstFail ? `<div class="callout bad" role="alert">${I('x')}<div class="col tight grow"><span class="strong">${cnt('failed')} failed, ${cnt('broken')} could not run</span><span>First problem: scenario ${firstFail.n + 1}, “${esc(firstFail.name)}”. ${esc(FAIL[firstFail.id].msg)}</span></div><div class="row tight wrap"><button class="btn sm" data-a="rtOpenFail" data-v="${firstFail.id}">Open the scenario</button><button class="btn sm" data-a="rtLine" data-v="${FAIL[firstFail.id].line}">${I('term')}Log line ${FAIL[firstFail.id].line}</button></div></div>` : ''}
<div class="split r"><section class="lit" data-surface="alt" id="rtBig">${run.live ? `<div class="big num">${run.done}<small>of ${run.total} scenarios done</small></div><p class="strong">${run.fails ? plural(run.fails, 'failure') + ' so far.' : 'No failures so far.'} Stage: ${stageName(run.stage)}.</p><p class="muted">${dur(run.elapsed)} in.</p>` : `<div class="big num">${Math.round(cnt('passed') / sc.length * 100)}%<small>passed</small></div><p class="strong">${cnt('passed')} of ${sc.length} scenarios passed. ${cnt('failed')} failed, ${cnt('broken')} could not run, ${cnt('skipped')} skipped.</p><p class="muted">Took ${dur(run.secs)}; the last five runs of this execution took 38 to 44 min.</p>`}</section>
<section class="panel"><dl class="kv"><dt>Device</dt><dd><a href="#/device/${d.id}">${d.name}</a> · ${d.plat} ${d.os} · ${host(d.host).name}</dd><dt>Build</dt><dd><a href="#/build/${run.build}-${d.plat}">${run.build}</a> · Sample Shop ${run.build === 413 ? '4.2.1' : '4.2.0'}</dd><dt>Test code</dt><dd><span class="mono">${esc(run.branch)}</span> <span class="mono muted">8d2a1c9</span></dd><dt>Suite and tags</dt><dd><span class="mono">${run.suite}</span> · <span class="mono">${esc(run.tags)}</span></dd><dt>Started</dt><dd>${run.live ? 'Today ' + hm(NOW - Math.round(run.elapsed / 60)) : run.at} by ${run.by}</dd></dl></section></div>
<section class="panel flush"><div class="ph"><h2>Stages</h2></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Stage</th><th>State</th><th class="r">Took</th><th>Note</th></tr></thead><tbody>${stageTable(stageRows(run, sc))}</tbody></table></div></section>`;
    return `<div class="head"><div><h1 class="row wrap">${esc(run.name)} ${st(run.live ? runWord(run) : run.status)}${REAL && run.kind && run.kind !== 'test' ? ` <span class="tag">${KIND[run.kind]}</span>` : ''}</h1><p class="sub"><span class="mono">${run.id}</span> · ${d.name} · <span class="mono">${esc(run.branch)}</span> · build ${run.build}</p></div><div class="acts"><button class="btn" data-a="copy" data-v="http://localhost:5173/#/run/${run.id}/${tab}" data-what="Link to this tab">${I('link')}Copy link</button>${run.live ? `<button class="btn danger" data-a="stopRun" data-v="${run.id}">${I('stop')}${run.status === 'queued' ? 'Cancel' : 'Stop'}</button>` : `<button class="btn" data-a="soon" data-v="Re-running the whole execution">${I('refresh')}Run again</button>${firstFail ? `<button class="btn primary" data-a="soon" data-v="Re-running ${cnt('failed') + cnt('broken')} scenarios">${I('play')}Run the ${cnt('failed') + cnt('broken')} that didn't pass</button>` : ''}`}</div></div>
<section class="panel" aria-label="Shape of the run"><div id="rtSpec">${spectrum(run, sc)}</div></section>
<div class="tabs" role="tablist" aria-label="Run sections">${tabs.map(t => `<button role="tab" data-a="rtTab" data-v="${run.id}/${t[0]}" aria-selected="${tab === t[0]}">${t[1]}${t[2] ? ` <span class="count num">${run.live ? done + '/' : ''}${t[2]}</span>` : ''}</button>`).join('')}</div>
<div role="tabpanel" class="col loose">${body}</div>`;
  },
  live(a) {
    const run = runInfo(a[0]); if (!run.live) return; const sc = scenFor(run), tab = a[1] || 'overview';
    if (!$('#rtSpec :focus')) part('rtSpec', spectrum(run, sc));
    if (tab === 'scenarios' && !$('#rtScen input:focus')) part('rtScen', scenList(run, sc));
    if (tab === 'log' && S.rt.follow && document.activeElement.id !== 'logBox' && !$('#rtLog input:focus')) { part('rtLog', logView(run)); const b = $('#logBox'); if (b) b.scrollTop = b.scrollHeight; }
    if (tab === 'cinema' && S.rt.frame == null && !$('#rtCine :focus')) part('rtCine', cinema(run, sc));
    if (tab === 'overview') part('rtBig', `<div class="big num">${run.done}<small>of ${run.total} scenarios done</small></div><p class="strong">${run.fails ? plural(run.fails, 'failure') + ' so far.' : 'No failures so far.'} Stage: ${stageName(run.stage)}.</p><p class="muted">${dur(run.elapsed)} in.</p>`);
  },
};
const rid = () => route().args[0];
A.rtTab = el => go('#/run/' + el.dataset.v);
A.rtF = el => { S.rt.filter = el.dataset.v; redraw(); };
A.rtQ = el => { S.rt.q = el.value; const r = runInfo(rid()); part('rtScen', scenList(r, scenFor(r))); };
A.rtOpen = el => { const id = el.dataset.v, same = S.rt.open === id; S.rt.open = same ? null : id; if (route().args[1] !== 'scenarios') { S.rt.filter = 'all'; S.rt.q = ''; go(`#/run/${rid()}/scenarios`); } else redraw(); setTimeout(() => { const e = document.getElementById('scn-' + id); if (e && !same) e.scrollIntoView({ block: 'center' }); }, 0); };
A.rtOpenFail = el => { S.rt.open = el.dataset.v; S.rt.filter = 'all'; S.rt.q = ''; go(`#/run/${rid()}/scenarios`); setTimeout(() => { const e = document.getElementById('scn-' + el.dataset.v); if (e) e.scrollIntoView({ block: 'center' }); }, 0); };
function logToHit() { const e = document.getElementById('L' + S.rt.hit), b = $('#logBox'); if (e && b) b.scrollTop = e.offsetTop - b.clientHeight / 2; }
A.rtLine = el => { const n = +el.dataset.v; S.rt.hit = null; go(`#/run/${rid()}/log/${n}`); };
A.rtCine = el => { S.rt.cs = el.dataset.v; S.rt.frame = null; go(`#/run/${rid()}/cinema`); };
A.rtLv = el => { S.rt.lv = el.dataset.v; S.rt.page = 0; redraw(); };
A.rtLq = el => { S.rt.lq = el.value; S.rt.page = 0; S.rt.follow = false; part('rtLog', logView(runInfo(rid()))); const i = $('[data-k="rtLq"]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
A.rtWrap = el => { S.rt.wrap = el.checked; redraw(); };
A.rtPage = el => { S.rt.page = +el.dataset.v; S.rt.follow = false; redraw(); const b = $('#logBox'); if (b) b.scrollTop = 0; };
A.rtFollow = () => { S.rt.follow = !S.rt.follow; S.rt.page = null; redraw(); };
A.rtCs = el => { S.rt.cs = el.value; S.rt.frame = null; redraw(); };
A.rtScrub = el => { S.rt.frame = +el.value; const r = runInfo(rid()); part('rtCine', cinema(r, scenFor(r))); const i = $('[data-k="rtScrub"]'); if (i) i.focus(); };
A.rtFrame = el => { S.rt.frame = el.dataset.v === 'live' ? null : +el.dataset.v; redraw(); };
