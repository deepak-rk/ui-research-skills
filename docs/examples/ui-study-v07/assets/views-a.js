/* views-a.js: Observatory (home), Devices, Device live view, Fleet, Builds */
'use strict';

const counts = () => DEVICES.reduce((a, d) => (a[d.state]++, a), { available: 0, inuse: 0, offline: 0, maintenance: 0, smoke: 0 });
const runOf = d => RUNS.find(r => r.id === d.run);
const stateErr = (what, retry) => `<div class="callout bad" role="alert">${I('alert')}<div class="col tight grow"><span class="strong">Couldn't load ${what}</span><span>The hub did not answer within 10 s. What you saw before may be out of date.</span></div><button class="btn sm" data-a="demoReset">${I('refresh')}${retry || 'Try again'}</button></div>`;
A.demoReset = () => { S.demo[route().name] = 'default'; draw(); toast('Loaded'); };
const skelRows = n => `<div class="panel" aria-busy="true"><span class="sr">Loading</span>${Array.from({ length: n }, (_, i) => `<div class="row"><div class="skel" style="width:${28 + (i * 13) % 30}%"></div><div class="skel right" style="width:${12 + (i * 7) % 10}%"></div></div>`).join('')}</div>`;

/* when a device is next needed by a schedule today: how long you can borrow it */
function nextBooking(d) { let best = null; SCHEDULES.forEach(s => { if (!s.enabled || !s.days.includes(0) || !s.devs.includes(d.id)) return; s.times.forEach(t => { const m = toMin(t); if (m > NOW && (!best || m < best.a)) best = { a: m, name: s.name, id: s.id }; }); }); return best; }
const freeLine = d => { const nb = nextBooking(d); return nb ? `until ${hm(nb.a)}, then ${esc(nb.name)}` : 'all day'; };

/* ================= Devices ================= */
S.dv = { q: '', host: 'all', plat: 'all', state: 'all', sort: 'state', dir: 1, view: 'cards' };
const ORDER = { inuse: 1, available: 0, maintenance: 2, smoke: 2, offline: 3 };
function devFiltered() {
  const f = S.dv, q = f.q.trim().toLowerCase();
  const list = DEVICES.filter(d => (f.host === 'all' || d.host === f.host) && (f.plat === 'all' || d.plat === f.plat) && (f.state === 'all' || d.state === f.state) && (!q || [d.name, d.id, d.os, d.form, host(d.host).name, d.app.ver, d.plat].join(' ').toLowerCase().includes(q)));
  const key = { name: d => d.name, state: d => ORDER[d.state], os: d => d.plat + pad(+d.os), host: d => d.host, app: d => d.app.code, battery: d => d.battery }[f.sort];
  return list.sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : a.name.localeCompare(b.name)) * f.dir; });
}
const mcpConfig = d => JSON.stringify({ mcpServers: { 'mobile-hub': { url: 'http://localhost:4000/mcp', device: d.id } } }, null, 2);
function devCard(d) {
  const run = runOf(d), h = host(d.host);
  return `<li class="panel"><div class="row"><a class="strong grow" href="#/device/${d.id}" style="text-decoration:none;font-size:var(--t-base)">${esc(d.name)}</a>${st(d.state)}</div>
<dl class="kv xs"><dt>System</dt><dd>${d.plat} ${d.os} · ${d.form}</dd><dt>Host</dt><dd>${h.name} · ${d.conn}</dd><dt>App</dt><dd>Sample Shop ${d.app.ver} <span class="muted">(${d.app.code})</span>${d.app.code < 412 ? ` <span class="st warn">${I('alert')}behind</span>` : ''}</dd><dt>Battery</dt><dd class="num">${d.state === 'offline' ? '<span class="muted">unknown</span>' : d.battery + '%'}</dd>${d.state === 'available' ? `<dt>Free</dt><dd>${freeLine(d)}</dd>` : ''}</dl>
${d.state === 'inuse' && run ? `<a class="row tight xs" href="#/run/${run.id}" style="text-decoration:none">${phase(run.done, run.total)}<span class="grow">${esc(run.name)}</span><span class="num">${run.stage === 'executing' ? `${run.done}/${run.total}` : stageName(run.stage)}</span></a>` : ''}
${d.state === 'offline' ? `<p class="xs">Last seen ${ago(d.seen)}. Check the cable, then the agent on ${h.name}.</p>` : ''}${d.note ? `<p class="xs">${esc(d.note)}</p>` : ''}
<details class="xs"><summary class="muted">Last 5 events</summary><ul class="col tight" style="margin-top:var(--s2)">${EVENTS.map((e, i) => `<li class="row"><span class="grow">${e}</span><span class="muted nowrap">${ago(700 * (i + 1) * (i + 1))}</span></li>`).join('')}</ul></details>
<div class="row tight" style="margin-top:auto"><a class="btn sm" href="#/device/${d.id}">${I('device')}${d.state === 'inuse' ? 'Watch' : 'Live view'}</a><button class="btn sm ghost" data-a="copy" data-v="${esc(mcpConfig(d))}" data-what="MCP config for ${d.name}">${I('copy')}MCP config</button></div></li>`;
}
function devList() {
  const list = devFiltered(), f = S.dv;
  if (!list.length) return `<div class="empty">${I('search')}<h2>No device matches these filters</h2><p>${f.q ? `Nothing contains “${esc(f.q)}”. ` : ''}${DEVICES.length} devices are hidden by the current filters.</p><button class="btn" data-a="dvClear">Clear filters</button></div>`;
  if (f.view === 'table') {
    const th = (k, l, r) => `<th${r ? ' class="r"' : ''} aria-sort="${f.sort === k ? (f.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button data-a="dvSort" data-v="${k}">${l}${f.sort === k ? I(f.dir > 0 ? 'chevd' : 'chevr') : ''}</button></th>`;
    return `<div class="panel flush scroll-x"><table class="tbl"><caption class="sr">Devices, sortable</caption><thead><tr>${th('name', 'Device')}${th('state', 'State')}${th('os', 'System')}${th('host', 'Host')}${th('app', 'App')}${th('battery', 'Battery', 1)}<th>Now</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
${list.map(d => { const run = runOf(d); return `<tr><th scope="row"><a href="#/device/${d.id}">${esc(d.name)}</a><div class="xs muted">${d.form}</div></th><td>${st(d.state)}</td><td>${d.plat} ${d.os}</td><td>${host(d.host).name}<div class="xs muted">${d.conn}</div></td><td>${d.app.ver} <span class="muted">(${d.app.code})</span></td><td class="r num">${d.state === 'offline' ? '<span class="muted">unknown</span>' : d.battery + '%'}</td><td>${run ? `<a class="row tight" href="#/run/${run.id}" style="font-weight:400">${phase(run.done, run.total)}<span class="num">${run.done}/${run.total}</span></a>` : d.state === 'offline' ? `<span class="muted">seen ${ago(d.seen)}</span>` : d.state === 'available' ? `<span class="muted">Free ${freeLine(d)}</span>` : d.state === 'smoke' ? '<span class="muted">Smoke check, about a minute</span>' : '<span class="muted">Out of service</span>'}</td><td><a class="btn sm" href="#/device/${d.id}">Open</a></td></tr>`; }).join('')}</tbody></table></div>`;
  }
  if (f.sort !== 'state') return `<ul class="auto">${list.map(devCard).join('')}</ul>`;
  return DSTATES.map(s => { const g = list.filter(d => d.state === s); return g.length ? `<section class="col"><div class="sec"><h2>${ST[s][2]}</h2><span class="n num">${g.length}</span></div><ul class="auto">${g.map(devCard).join('')}</ul></section>` : ''; }).join('');
}
V.devices = {
  title: 'Devices', demo: [['loading', 'Loading'], ['error', 'Hub not answering']],
  render() {
    const c = counts(), f = S.dv;
    const seg = (k, v, l) => `<button data-a="dvSet" data-v="${k}:${v}" aria-pressed="${f[k] === v}">${l}</button>`;
    return `<div class="head"><div><h1>Devices</h1><p class="sub">Refreshes on its own every few seconds. Pause it from the top bar.</p></div><div class="acts"><a class="btn primary" href="#/runner">${I('play')}New run</a></div></div>
${demo() === 'error' ? stateErr('devices') : ''}
<div class="toolbar">
  <div class="seg" role="group" aria-label="Filter by state">${seg('state', 'all', `All <span class="num muted">${DEVICES.length}</span>`)}${DSTATES.map(s => seg('state', s, `${I(ST[s][1])}${ST[s][2]} <span class="num muted">${c[s]}</span>`)).join('')}</div>
</div>
<div class="toolbar">
  <label class="search grow" style="max-width:22rem">${I('search')}<span class="sr">Search devices</span><input type="search" data-i="dvQ" data-k="dvQ" value="${esc(f.q)}" placeholder="Name, system, host or app version" spellcheck="false"></label>
  <label class="row tight"><span class="muted">Host</span><select data-i="dvSel" data-v="host" data-k="dvHost"><option value="all">All hosts</option>${HOSTS.map(h => `<option value="${h.id}"${f.host === h.id ? ' selected' : ''}>${h.name}</option>`).join('')}</select></label>
  <div class="seg" role="group" aria-label="Platform">${seg('plat', 'all', 'Both')}${seg('plat', 'Android', 'Android')}${seg('plat', 'iOS', 'iOS')}</div>
  <label class="row tight"><span class="muted">Sort</span><select data-i="dvSel" data-v="sort" data-k="dvSort">${[['state', 'State'], ['name', 'Name'], ['os', 'System'], ['host', 'Host'], ['app', 'App version'], ['battery', 'Battery']].map(o => `<option value="${o[0]}"${f.sort === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></label>
  <div class="seg right" role="group" aria-label="Layout">${seg('view', 'cards', I('grid') + 'Cards')}${seg('view', 'table', I('rows') + 'Table')}</div>
</div>
<div id="dvList" class="col loose">${demo() === 'loading' ? `<div class="auto">${skelRows(4)}${skelRows(4)}${skelRows(4)}</div>` : devList()}</div>`;
  },
  live() { if (demo() === 'default' && !$('#dvList details[open]')) part('dvList', devList()); },
};
A.dvSet = el => { const [k, v] = el.dataset.v.split(':'); S.dv[k] = v; redraw(); };
A.dvSel = el => { S.dv[el.dataset.v] = el.value; S.dv.dir = 1; part('dvList', devList()); };
A.dvQ = el => { S.dv.q = el.value; part('dvList', devList()); };
A.dvSort = el => { const k = el.dataset.v; if (S.dv.sort === k) S.dv.dir *= -1; else { S.dv.sort = k; S.dv.dir = 1; } redraw(); };
A.dvClear = () => { Object.assign(S.dv, { q: '', host: 'all', plat: 'all', state: 'all' }); redraw(); };

/* ================= Device live view ================= */
S.dt = 'overview'; S.flags = { newCheckout: 'on', tipping: 'off', giftMessage: 'unread' }; S.perms = { Camera: 'granted', Location: 'denied', Notifications: 'unasked', Photos: 'unasked' }; S.env = 'staging';
function deviceFrame(d, run) {
  const dm = demo();
  if (d.state === 'offline') return `<div class="frame"><div class="scr"><div class="body" style="justify-content:center;align-items:center;text-align:center">${I('off')}<span class="strong">No picture</span><span class="xs muted">The device stopped answering ${ago(d.seen)}.</span></div></div></div>`;
  if (dm === 'connecting') return `<div class="frame" aria-busy="true"><div class="scr"><div class="body"><div class="skel" style="height:20px;width:60%"></div><div class="skel" style="height:64px"></div><div class="skel" style="height:64px"></div><div class="skel" style="height:32px"></div><span class="cap">Connecting to the stream…</span></div></div></div>`;
  if (dm === 'lost') return `<div class="frame"><div class="scr"><div class="body" style="justify-content:center;align-items:center;text-align:center">${I('alert')}<span class="strong">Stream lost</span><span class="xs muted">The run is not affected. Trying again in 3 s.</span><button class="btn sm" data-a="demoReset">Reconnect now</button></div></div></div>`;
  return `<div class="frame"><div class="scr"><div class="bar"><span class="num">${hm(NOW)}</span><span class="num">${d.battery}%</span></div><div class="body"><div class="blk t"></div><div class="blk c"></div><div class="blk c"></div><div class="blk" style="width:40%"></div><div class="blk b"></div><span class="cap">${run ? 'Mirrored from the run' : 'Drawn placeholder for the live screen'}</span></div></div></div>`;
}
function deviceTab(d) {
  const t = S.dt, h = host(d.host);
  if (t === 'overview') return `<div class="col loose">
<section class="col"><h3>Connection</h3><dl class="kv"><dt>Host</dt><dd><a href="#/fleet">${h.name}</a> · agent ${h.agent}</dd><dt>Link</dt><dd>${I(d.conn === 'Wi-Fi' ? 'wifi' : 'usb')} ${d.conn}</dd><dt>System</dt><dd>${d.plat} ${d.os} · ${d.form}</dd><dt>Device id</dt><dd class="row tight"><span class="mono">${d.id}-••••-••••-7f3a</span><button class="btn sm ghost" data-a="copy" data-v="${d.id}-0000-0000-7f3a" data-what="Device id">${I('copy')}Copy</button></dd><dt>Appium</dt><dd>${st('on', 'Session server running')}</dd><dt>Battery</dt><dd class="num">${d.state === 'offline' ? 'unknown' : d.battery + '%'}</dd>${d.state === 'available' ? `<dt>Free</dt><dd>${freeLine(d)}</dd>` : ''}</dl></section>
<section class="col"><h3>Use this device from an editor (MCP)</h3><pre class="code">${esc(mcpConfig(d))}</pre><div class="row wrap tight"><button class="btn sm" data-a="copy" data-v="${esc(mcpConfig(d))}" data-what="Full MCP config">${I('copy')}Copy full config (JSON)</button><button class="btn sm" data-a="copy" data-v="http://localhost:4000/mcp" data-what="Endpoint URL">${I('link')}Copy endpoint URL only</button></div></section>
<section class="col"><h3>Last 5 events</h3><ul class="list">${EVENTS.map((e, i) => `<li><span class="grow">${e}</span><span class="muted nowrap">${ago(700 * (i + 1) * (i + 1))}</span></li>`).join('')}</ul></section></div>`;
  if (t === 'caps') return `<ul class="list">${[['Screenshot', 'on', 'Available'], ['Screen stream', 'on', 'Available, 24 frames a second'], ['Install and remove apps', 'on', 'Available'], ['Device log', d.plat === 'iOS' ? 'tail' : 'on', d.plat === 'iOS' ? 'Needs developer mode switched on' : 'Available'], ['Touch and type from the browser', 'pending', 'Not built yet'], ['Network shaping', 'offline', 'Not supported on this system version'], ['Biometric prompt', d.form.includes('ulator') ? 'on' : 'offline', d.form.includes('ulator') ? 'Available on emulators and simulators' : 'Emulators and simulators only']].map(c => `<li><span class="grow strong">${c[0]}</span>${st(c[1], c[2])}</li>`).join('')}</ul><p class="xs muted">A capability that is not built says so. It is never shown as a disabled button with no reason.</p>`;
  if (t === 'apps') return `<div class="scroll-x"><table class="tbl"><thead><tr><th>App</th><th>Version</th><th>Build</th><th>Installed</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
<tr><th scope="row">Sample Shop</th><td>${d.app.ver}</td><td class="num">${d.app.code}${d.app.code < 412 ? ` ${st('outdated', 'behind 412')}` : ''}</td><td class="muted">${ago(90000)}</td><td class="row tight"><button class="btn sm" data-a="installPick" data-v="${d.id}">Install another build</button><button class="btn sm ghost" data-a="soon" data-v="App data cleared on ${d.name}">Clear data</button></td></tr>
<tr><th scope="row">Sample Shop (staging)</th><td>4.2.1</td><td class="num">413</td><td class="muted">${ago(2400)}</td><td class="row tight"><button class="btn sm ghost" data-a="confirmDel" data-v="Sample Shop (staging) on ${d.name}" data-verb="Uninstall">${I('trash')}Uninstall</button></td></tr>
<tr><th scope="row">Test helper</th><td>1.4.0</td><td class="num">27</td><td class="muted">${ago(1200000)}</td><td></td></tr></tbody></table></div><p class="xs muted">Version name and build number are both shown; two builds can share a version name.</p>`;
  if (t === 'setup') {
    const tri = (group, key, val, opts) => `<div class="seg" role="group" aria-label="${key}">${opts.map(o => `<button data-a="tri" data-v="${group}:${key}:${o[0]}" aria-pressed="${val === o[0]}">${I(o[2])}${o[1]}</button>`).join('')}</div>`;
    return `<div class="col loose"><p class="muted">What the app is set to on this device before a run starts. “Not read yet” is its own state: it is never drawn the same as “Off”.</p>
<div class="field" style="max-width:20rem"><label for="envSel">Environment</label><select id="envSel" data-i="envSel"><option${S.env === 'staging' ? ' selected' : ''}>staging</option><option${S.env === 'test' ? ' selected' : ''}>test</option><option${S.env === 'local' ? ' selected' : ''}>local</option></select><span class="hint">From the project file, key <span class="mono">environments</span>.</span></div>
<section class="col"><h3>Feature flags</h3><ul class="list">${Object.entries(S.flags).map(([k, v]) => `<li class="row wrap"><span class="mono grow">${k}</span>${tri('flags', k, v, [['on', 'On', 'check'], ['off', 'Off', 'x'], ['unread', 'Not read yet', 'ring']])}</li>`).join('')}</ul></section>
<section class="col"><h3>Permissions</h3><ul class="list">${Object.entries(S.perms).map(([k, v]) => `<li class="row wrap"><span class="grow">${k}</span>${tri('perms', k, v, [['granted', 'Granted', 'check'], ['denied', 'Denied', 'x'], ['unasked', 'Not asked yet', 'ring']])}</li>`).join('')}</ul></section>
<div class="row"><button class="btn primary" data-a="soon" data-v="Setup applied to ${d.name}">Apply to device</button><span class="xs muted">Applies on the next app start.</span></div></div>`;
  }
  if (t === 'console') return `<div class="term tail" style="max-height:22rem" tabindex="0" aria-label="Device log"><ol>${Array.from({ length: 14 }, (_, i) => { const g = rng(i + d.id.charCodeAt(1)), lv = g() > 0.85 ? 'WARN' : g() > 0.95 ? 'ERROR' : 'INFO'; return `<li class="${lv}"><span class="ts">${clock(NOW * 60 - 60 + i * 4)}</span><span class="lv">${lv}</span><span>${['ActivityManager: start activity', 'Display: frame 16 ms', 'Network: 200 GET /basket', 'Input: tap 540,1210', 'Memory: 412 MB in use', 'Thermal: normal'][Math.floor(g() * 6)]}</span></li>`; }).join('')}</ol></div><p class="xs muted">The device's own log, last 14 lines. A run's log lives on the run.</p>`;
  return `<div class="scroll-x"><table class="tbl"><thead><tr><th>Run</th><th>Result</th><th class="r">Scenarios</th><th class="r">Took</th><th>When</th></tr></thead><tbody>${HISTORY.slice(0, 5).map(r => `<tr><th scope="row"><a href="#/run/${r.id}">${esc(r.name)}</a></th><td>${st(r.status)}</td><td class="r num">${r.p}/${r.p + r.f + r.b + r.s}</td><td class="r num">${dur(r.secs)}</td><td class="muted">${r.at}</td></tr>`).join('')}</tbody></table></div><div class="row"><span class="big num" style="font-size:var(--t-3xl)">94%</span><span class="muted">of 42 runs on this device passed in the last 30 days</span></div>`;
}
V.device = {
  title: 'Device', demo: [['connecting', 'Stream connecting'], ['lost', 'Stream lost']],
  crumbs: a => [['Devices', '#/devices'], [(dev(a[0]) || DEVICES[0]).name]],
  render(a) {
    const d = dev(a[0]) || DEVICES[0], run = runOf(d), tabs = [['overview', 'Overview'], ['caps', 'Capabilities'], ['apps', 'Installed apps'], ['setup', 'App setup'], ['console', 'Console'], ['runs', 'Recent runs']];
    const locked = d.state === 'inuse', off = d.state === 'offline';
    return `<div class="head"><div><h1 class="row">${esc(d.name)} ${st(d.state)}</h1><p class="sub">${d.plat} ${d.os} · ${d.form} · ${host(d.host).name}</p></div>
<div class="acts"><label class="row tight"><span class="muted">Device</span><select data-i="devGo" data-k="devGo">${HOSTS.map(h => `<optgroup label="${h.name}">${DEVICES.filter(x => x.host === h.id).map(x => `<option value="${x.id}"${x.id === d.id ? ' selected' : ''}>${esc(x.name)} · ${ST[x.state][2].toLowerCase()}</option>`).join('')}</optgroup>`).join('')}</select></label>${REAL ? `<button class="btn" data-a="devSmoke" data-v="${d.id}" ${locked || off || d.state === 'smoke' ? 'disabled' : ''}>${I('probe')}Check it now</button>` : `<div class="seg" role="group" aria-label="Device state"><button data-a="devState" data-v="${d.id}:available" aria-pressed="${d.state !== 'maintenance'}" ${locked || off ? 'disabled' : ''}>In service</button><button data-a="devState" data-v="${d.id}:maintenance" aria-pressed="${d.state === 'maintenance'}" ${locked || off ? 'disabled' : ''}>${I('wrench')}Maintenance</button></div>`}
<button class="btn" data-a="soon" data-v="Screenshot saved to this device's events" ${off ? 'disabled' : ''}>${I('cam')}Screenshot</button><button class="btn" data-a="installPick" data-v="${d.id}" ${locked || off ? 'disabled' : ''}>${I('download')}Install build</button><button class="btn danger" data-a="confirmDel" data-v="${d.name}" data-verb="Restart" ${locked || off ? 'disabled' : ''}>${I('refresh')}Restart</button></div></div>
${locked ? `<div class="callout info">${I('info')}<div class="grow">You are watching. <a href="#/run/${run.id}">${esc(run.name)}</a> is using this device, so install, restart and the state switch are locked until it ends (${run.done} of ${run.total} scenarios done).</div></div>` : ''}${d.state === 'smoke' ? `<div class="callout info" role="status">${I('probe')}<div class="grow"><span class="strong">Being checked.</span> The hub opens a session on it, starts the app and closes it again. That takes about a minute. Until it passes, the device takes no run and is not counted as free.</div></div>` : ''}
${off ? `<div class="callout bad" role="alert">${I('off')}<div class="grow"><span class="strong">Offline for 2 h 14 min.</span> Nothing can be sent to it. Check the cable, then the agent on ${host(d.host).name}. Schedules that pick this device skip it and say so.</div><a class="btn sm" href="#/fleet">Open fleet</a></div>` : ''}
<div class="split r">
  <section class="panel" aria-label="Screen"><div class="ph"><h2>Screen</h2><span class="note">${off ? 'No stream' : demo() === 'connecting' ? 'Connecting…' : demo() === 'lost' ? 'Reconnecting' : `${st('running', 'Live')} · 24 frames a second · 180 ms behind`}</span></div>${deviceFrame(d, run)}
    <p class="xs muted">${locked ? 'Other people can watch this same stream; one capture is shared.' : 'Viewing only. Touch from the browser is not built yet.'}</p></section>
  <section class="panel"><div class="tabs" role="tablist" aria-label="Device sections">${tabs.map(t => `<button role="tab" data-a="devTab" data-v="${t[0]}" aria-selected="${S.dt === t[0]}">${t[1]}</button>`).join('')}</div><div role="tabpanel">${deviceTab(d)}</div></section>
</div>`;
  },
};
A.devTab = el => { S.dt = el.dataset.v; redraw(); };
A.devGo = el => go('#/device/' + el.value);
A.devState = el => { const [id, s] = el.dataset.v.split(':'), d = dev(id); d.state = s; redraw(); toast(s === 'maintenance' ? `${d.name} is out of service. Schedules will skip it.` : `${d.name} is back in service`); };
A.devSmoke = el => { const d = dev(el.dataset.v); d.state = 'smoke'; redraw(); toast(`Checking ${d.name}. It takes no run until the check has passed.`); };
A.tri = el => { const [g, k, v] = el.dataset.v.split(':'); S[g][k] = v; redraw(); };
A.envSel = el => { S.env = el.value; };
A.confirmDel = el => {
  const what = el.dataset.v, verb = el.dataset.verb || 'Delete';
  dialog(`${verb} ${esc(what)}?`, `<p>${verb === 'Delete' ? 'This removes it for everyone and cannot be undone. Past runs it produced are kept.' : verb === 'Restart' ? 'The device will be unavailable for about a minute. Nothing is queued on it right now.' : 'The app and its data are removed from the device.'}</p>`,
    `<button class="btn" data-a="closeDlg">Keep it</button><button class="btn danger" data-a="didConfirm" data-v="${esc(verb + ': ' + what)}">${I(verb === 'Restart' ? 'refresh' : 'trash')}${verb} ${esc(what)}</button>`);
};
A.didConfirm = el => { $('#dlg').close(); toast(el.dataset.v + ' (nothing real was changed in this mock)'); };
A.installPick = el => {
  const d = dev(el.dataset.v), list = BUILDS.filter(b => b.plat === d.plat);
  dialog(`Install a build on ${esc(d.name)}`, `<p class="muted">Only ${d.plat} builds are listed. A build that failed its checksum cannot be picked.</p><ul class="list">${list.map(b => `<li><span class="col tight grow"><span class="strong">Build ${b.n} · ${b.ver}</span><span class="xs muted">${esc(b.branch)} · ${esc(b.commit)}</span></span>${st(b.sum)}<button class="btn sm ${b.sum === 'verified' ? 'primary' : ''}" ${b.sum !== 'verified' ? `disabled title="${b.sum === 'mismatch' ? 'Checksum mismatch' : 'Still verifying'}"` : ''} data-a="didConfirm" data-v="Install build ${b.n} on ${d.name}">Install</button></li>`).join('')}</ul>`, '', true);
};

/* ================= Fleet ================= */
S.fl = { host: 'west', metric: 'ram', range: '1h' };
function series(h, metric, n) { const g = rng(h.id.charCodeAt(0) * 7 + metric.length * 13 + n), end = { cpu: h.cpu, ram: h.ram, disk: h.disk, lat: h.lat }[metric], vol = { cpu: 14, ram: 5, disk: 0.6, lat: 9 }[metric]; let v = end - (metric === 'ram' ? 18 : 4); const out = []; for (let i = 0; i < n; i++) { v += (end - v) * 0.12 + (g() - 0.5) * vol; out.push(Math.max(1, v)); } out[n - 1] = end; return out; }
/* shared chart frame: shapes stretch, labels stay crisp because they are HTML */
function chartFrame(shapes, o) {
  return `<div class="chart" role="img" aria-label="${o.aria}"><div class="plot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${shapes}</svg>${o.yt.map(t => `<span class="yl" style="top:${t[0]}%">${t[1]}</span>`).join('')}${(o.notes || []).map(n => `<span class="nl" style="top:${n[0]}%">${n[1]}</span>`).join('')}${o.dot ? `<span class="pt" style="left:${o.dot[0]}%;top:${o.dot[1]}%"></span>` : ''}</div><div class="xl"><span>${o.xl}</span><span>${o.xr}</span></div></div>`;
}
function lineChart(h, metric, range) {
  const n = { '15m': 30, '1h': 60, '24h': 96 }[range], ys = series(h, metric, n), pct = metric !== 'lat', max = pct ? 100 : Math.ceil(Math.max(60, ...ys) * 1.15 / 10) * 10;
  const X = i => i / (n - 1) * 100, Y = v => (1 - v / max) * 100, pts = ys.map((v, i) => `${X(i).toFixed(2)},${Y(v).toFixed(2)}`).join(' ');
  const unit = pct ? '%' : ' ms', label = { cpu: 'CPU', ram: 'RAM', disk: 'Disk', lat: 'Latency to hub' }[metric];
  const shapes = `${[0, 50, 100].map(p => `<line class="gr" x1="0" x2="100" y1="${p}" y2="${p}"/>`).join('')}${pct ? `<line class="th" x1="0" x2="100" y1="${Y(70)}" y2="${Y(70)}"/><line class="th hi" x1="0" x2="100" y1="${Y(90)}" y2="${Y(90)}"/>` : ''}<polygon class="ar" points="0,100 ${pts} 100,100"/><polyline class="ln" points="${pts}"/>`;
  return chartFrame(shapes, { aria: `${label} on ${h.name}, last ${range}: now ${ys[n - 1].toFixed(0)}${unit}, lowest ${Math.min(...ys).toFixed(0)}${unit}, highest ${Math.max(...ys).toFixed(0)}${unit}`, yt: [[0, max + unit.trim()], [50, max / 2], [100, 0]], notes: pct ? [[Y(70), 'watch 70%'], [Y(90), 'act 90%']] : [], dot: [100, Y(ys[n - 1])], xl: range + ' ago', xr: 'now' });
}
const beats = h => `<span class="beats" role="img" aria-label="Last 60 heartbeats, ${h.missed.length} missed">${Array.from({ length: 60 }, (_, i) => `<i${h.missed.includes(i) ? ' class="m"' : ''}></i>`).join('')}</span>`;
const COMPONENTS = [['Hub agent', '0.9.4', '0.9.3', '0.9.4'], ['Appium', '2.11.3', '2.11.3', '2.11.3'], ['Android driver', '3.7.1', 'n/a', '3.7.1'], ['iOS driver', 'n/a', '7.21.0', '7.24.2'], ['Node', '22.11', '22.11', '22.11'], ['Android tools', '35.0.2', 'n/a', '35.0.2'], ['Xcode', 'n/a', '16.1', '16.1']];
V.fleet = {
  title: 'Fleet', demo: [['stale', 'One agent stale'], ['loading', 'Loading'], ['error', 'Hub not answering']],
  render() {
    const f = S.fl, sel = host(f.host), stale = demo() === 'stale';
    const seg = (k, v, l) => `<button data-a="flSet" data-v="${k}:${v}" aria-pressed="${f[k] === v}">${l}</button>`;
    if (demo() === 'loading') return `<div class="head"><h1>Fleet</h1></div>${skelRows(3)}${skelRows(6)}`;
    return `<div class="head"><div><h1>Fleet</h1><p class="sub">The hub, the hosts that report to it, and what each one runs.</p></div><div class="acts"><button class="btn primary" data-a="rollout">${I('download')}Update agents to ${HUB.version}</button></div></div>
${demo() === 'error' ? stateErr('the fleet') : ''}
<section class="lit" data-surface="alt"><div class="big num">${stale ? 2 : 3}<small>of 3 agents reporting</small></div>
<p class="strong">${stale ? 'host-east has not reported for 14 min. Its 3 devices are shown as last known.' : 'All agents are reporting. host-west needs a look: RAM is at 91% and it missed 3 heartbeats in the last hour.'}</p>
<p class="muted">An agent counts as reporting only if its last heartbeat is under 30 s old. One agent is a version behind the hub.</p></section>
<section class="panel"><div class="ph"><h2>Hub</h2><span class="note">This is the machine serving this page</span></div><dl class="kv" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));display:grid">${[['Version', HUB.version], ['Up for', HUB.uptime], ['Database', st('on', HUB.db)], ['Queue', plural(HUB.queue, 'run') + ' waiting']].map(k => `<div class="col tight"><dt>${k[0]}</dt><dd class="strong">${k[1]}</dd></div>`).join('')}</dl></section>
<section class="panel flush"><div class="ph"><h2>Hosts</h2><span class="note">Marks on each bar are the 70% and 90% lines</span></div><div class="scroll-x"><table class="tbl" style="min-width:880px"><thead><tr><th>Host</th><th>Agent</th><th style="width:15rem">Load</th><th>Network</th><th>Heartbeats, last hour</th><th>Devices</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
${HOSTS.map(h => { const isStale = stale && h.id === 'east', n = DEVICES.filter(d => d.host === h.id), busy = n.filter(d => d.state === 'inuse').length; return `<tr class="${f.host === h.id ? 'sel' : ''}"><th scope="row"><button class="btn sm ghost" data-a="flSet" data-v="host:${h.id}" aria-pressed="${f.host === h.id}" style="font-weight:600;color:var(--ink)">${h.name}</button><div class="xs muted">${h.os} · Appium ${h.appium.toLowerCase()}</div></th>
<td>${isStale ? st('stale', 'Stale 14 min') : st('fresh', `Beat ${h.beat} s ago`)}<div class="xs">${h.agent} ${h.agent !== HUB.version ? st('outdated', 'behind') : ''}</div></td>
<td><div class="col tight">${meter('CPU', h.cpu)}${meter('RAM', h.ram)}${meter('Disk', h.disk)}</div></td>
<td class="xs num nowrap">↓ ${h.down} Mbit/s<br>↑ ${h.up} Mbit/s<br>${h.lat} ms to hub</td>
<td>${beats(h)}<div class="xs muted">${h.missed.length ? h.missed.length + ' missed' : 'None missed'}</div></td>
<td class="num">${n.length}<div class="xs muted">${busy} in use</div></td>
<td><button class="btn sm" data-a="agentLog" data-v="${h.id}">${I('term')}Log</button></td></tr>`; }).join('')}</tbody></table></div></section>
<section class="panel"><div class="ph"><h2>${sel.name} over time</h2><div class="row wrap tight right"><div class="seg" role="group" aria-label="Metric">${seg('metric', 'cpu', 'CPU')}${seg('metric', 'ram', 'RAM')}${seg('metric', 'disk', 'Disk')}${seg('metric', 'lat', 'Latency')}</div><div class="seg" role="group" aria-label="Time range">${seg('range', '15m', '15 min')}${seg('range', '1h', '1 h')}${seg('range', '24h', '24 h')}</div></div></div>
${lineChart(sel, f.metric, f.range)}<p class="xs muted">${f.metric === 'lat' ? 'Round trip from the agent to the hub.' : 'Dashed lines mark 70% (watch) and 90% (act).'} Pick another host by its name in the table above. Runs on this host in the window: ${RUNS.filter(r => dev(r.dev).host === sel.id && r.status === 'running').map(r => `<a href="#/run/${r.id}">${esc(r.name)}</a>`).join(', ') || 'none'}.</p></section>
<section class="panel flush"><div class="ph"><h2>What each host runs</h2><span class="note">A cell that differs from the rest of its row is marked</span></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Component</th>${HOSTS.map(h => `<th>${h.name}</th>`).join('')}</tr></thead><tbody>${COMPONENTS.map(c => { const vals = c.slice(1).filter(v => v !== 'n/a'), top = vals.slice().sort().pop(); return `<tr><th scope="row">${c[0]}</th>${c.slice(1).map(v => `<td class="${v === 'n/a' ? 'muted' : ''}">${v === 'n/a' ? 'not installed' : v}${v !== 'n/a' && v !== top ? ` ${st('outdated', 'older')}` : ''}</td>`).join('')}</tr>`; }).join('')}
<tr><th scope="row">Emulator proxy</th><td class="muted">no emulators</td><td class="muted">no emulators</td><td>${st('on', 'Set on 2 of 2')}</td></tr></tbody></table></div></section>`;
  },
};
A.flSet = el => { const [k, v] = el.dataset.v.split(':'); S.fl[k] = v; redraw(); };
A.agentLog = el => {
  const h = host(el.dataset.v), g = rng(h.id.length * 99);
  dialog(`Agent log · ${h.name}`, `<p class="muted">Streaming from ${h.name} since 10:02. The agent keeps its last 2,000 lines; older lines are on the host.</p><div class="term tail" style="max-height:50dvh" tabindex="0"><ol>${Array.from({ length: 22 }, (_, i) => { const r = g(), lv = h.id === 'west' && (i === 9 || i === 10) ? 'WARN' : r > 0.93 ? 'WARN' : 'INFO'; return `<li class="${lv}"><span class="ts">${clock(NOW * 60 - 600 + i * 27)}</span><span class="lv">${lv}</span><span>${lv === 'WARN' && h.id === 'west' ? 'Heartbeat late by 6 s: memory pressure' : ['Heartbeat sent', 'Device list unchanged (4)', 'Appium session server healthy', 'Build cache: 3 builds, 204 MB', 'Run log chunk forwarded'][Math.floor(r * 5)]}</span></li>`; }).join('')}</ol></div>`, `<button class="btn" data-a="copy" data-v="agent log ${h.name}" data-what="Visible lines">${I('copy')}Copy visible lines</button><button class="btn" data-a="closeDlg">Close</button>`, true);
};
S.ro = { step: 0, mode: 'wait' };
function rolloutBody() {
  const r = S.ro, steps = ['Drain', 'Download', 'Restart', 'Health check'];
  const row = (h, at, note) => `<li class="row wrap"><span class="strong" style="width:7rem">${h}</span><span class="row tight grow wrap">${steps.map((s, i) => `<span class="tag ${i < at ? 'accent' : ''}">${i < at ? I('check') : i === at && r.step > 0 && at < 4 ? I('half') : I('ring')}${s}</span>`).join('')}</span><span class="xs muted">${note}</span></li>`;
  const w = r.step === 0 ? 0 : r.mode === 'wait' && r.step < 3 ? 0 : Math.min(4, r.step - (r.mode === 'wait' ? 2 : 0));
  return `<p>Updates every agent to ${HUB.version}. The rollout is fleet-wide: hosts already on ${HUB.version} are checked and skipped.</p>
<div class="callout warn">${I('alert')}<div class="col tight grow"><span class="strong">host-west has 1 run in progress</span><span>Account regression is at ${RUNS[1].done} of ${RUNS[1].total} scenarios. Restarting the agent now would break it.</span>
<label class="check"><input type="radio" name="ro" data-i="roMode" value="wait" ${r.mode === 'wait' ? 'checked' : ''} ${r.step ? 'disabled' : ''}>Wait for it to finish, take no new runs (about 4 min)</label>
<label class="check"><input type="radio" name="ro" data-i="roMode" value="stop" ${r.mode === 'stop' ? 'checked' : ''} ${r.step ? 'disabled' : ''}>Stop the run and update now</label></div></div>
<ul class="list">${row('host-north', r.step ? 4 : 0, r.step ? 'Already on ' + HUB.version + ', skipped' : 'On ' + HUB.version)}${row('host-west', w, r.step === 0 ? 'On 0.9.3' : w === 0 ? 'Draining: waiting for 1 run' : w >= 4 ? 'Updated, healthy' : steps[w] + '…')}${row('host-east', r.step ? 4 : 0, r.step ? 'Already on ' + HUB.version + ', skipped' : 'On ' + HUB.version)}</ul>
${w >= 4 ? `<div class="callout ok" role="status">${I('check')}<span>All 3 agents are on ${HUB.version}. No runs were lost.</span></div>` : ''}`;
}
const rolloutFoot = () => { const done = S.ro.step >= (S.ro.mode === 'wait' ? 6 : 4); return `<button class="btn ghost" data-a="soon" data-v="Rolled back to 0.9.3">${I('history')}Roll back to 0.9.3</button><span class="grow"></span>${done ? `<button class="btn primary" data-a="closeDlg">Done</button>` : S.ro.step ? `<button class="btn" disabled aria-busy="true">${I('half')}Updating…</button>` : `<button class="btn" data-a="closeDlg">Not now</button><button class="btn primary" data-a="roStart">Start update</button>`}`; };
const rolloutDraw = () => dialog('Update agents', rolloutBody(), rolloutFoot(), true);
A.rollout = () => { S.ro = { step: 0, mode: 'wait' }; rolloutDraw(); };
A.roMode = el => { S.ro.mode = el.value; };
A.roStart = () => { const tick = () => { if (!$('#dlg').open) return; S.ro.step++; rolloutDraw(); if (S.ro.step < (S.ro.mode === 'wait' ? 6 : 4)) setTimeout(tick, 900); else { HOSTS[1].agent = HUB.version; COMPONENTS[0][2] = HUB.version; } }; tick(); };

/* ================= Builds ================= */
S.bd = { q: '', plat: 'all' };
const buildId = b => b.n + '-' + b.plat;
function buildRows() {
  const q = S.bd.q.trim().toLowerCase(), list = BUILDS.filter(b => (S.bd.plat === 'all' || b.plat === S.bd.plat) && (!q || [b.n, b.ver, b.branch, b.commit, b.type].join(' ').toLowerCase().includes(q)));
  if (!list.length) return `<div class="empty">${I('box')}<h2>No build matches</h2><p>Try a build number, a branch or a word from the commit title.</p></div>`;
  return `<div class="panel flush scroll-x"><table class="tbl" style="min-width:860px"><thead><tr><th class="r">Build</th><th>Version</th><th>Platform</th><th>Branch and commit</th><th>Type</th><th class="r">Size</th><th>File check</th><th class="r">On devices</th><th>Added</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
${list.map(b => `<tr><th scope="row" class="r num"><a href="#/build/${buildId(b)}">${b.n}</a></th><td>${b.ver}</td><td>${b.plat}</td><td><span class="mono">${esc(b.branch)}</span><div class="xs muted">${esc(b.commit)}</div></td><td><span class="tag">${b.type}</span></td><td class="r num">${b.size.toFixed(1)}&nbsp;MB</td><td>${st(b.sum)}</td><td class="r num">${b.on}</td><td class="muted nowrap">${ago(b.at)}</td><td><a class="btn sm" href="#/build/${buildId(b)}">Open</a></td></tr>`).join('')}</tbody></table></div>`;
}
V.builds = {
  title: 'Builds', demo: [['empty', 'No builds yet']],
  render() {
    const head = `<div class="head"><div><h1>Builds</h1><p class="sub">App files the lab can install. Transfer and file check are separate: a build is usable only when its checksum matches.</p></div><div class="acts"><button class="btn primary" data-a="fetchBuild">${I('download')}Fetch a build</button></div></div>`;
    if (demo() === 'empty') return head + `<div class="empty">${I('box')}<h2>No builds yet</h2><p>Fetch one from a URL or a package store, or let your pipeline upload them. Runs can start as soon as one build passes its file check.</p><button class="btn primary" data-a="fetchBuild">${I('download')}Fetch a build</button></div>`;
    const latest = p => BUILDS.find(b => b.plat === p && b.sum === 'verified');
    return head + `<div class="auto">${['Android', 'iOS'].map(p => { const b = latest(p), n = BUILDS.filter(x => x.plat === p).length; return `<a class="panel" href="#/build/${buildId(b)}" style="text-decoration:none"><div class="row"><span class="strong grow" style="font-size:var(--t-base)">Sample Shop · ${p}</span><span class="muted xs">${n} builds</span></div><div class="row"><span class="big num" style="font-size:var(--t-3xl)">${b.n}</span><span class="col tight"><span>${b.ver} · ${b.type}</span><span class="xs muted">Newest usable build, on ${plural(b.on, 'device')}</span></span></div></a>`; }).join('')}</div>
<div class="toolbar"><label class="search grow" style="max-width:22rem">${I('search')}<span class="sr">Search builds</span><input type="search" data-i="bdQ" data-k="bdQ" value="${esc(S.bd.q)}" placeholder="Build number, branch or commit" spellcheck="false"></label><div class="seg" role="group" aria-label="Platform">${['all', 'Android', 'iOS'].map(p => `<button data-a="bdPlat" data-v="${p}" aria-pressed="${S.bd.plat === p}">${p === 'all' ? 'Both' : p}</button>`).join('')}</div></div>
<div id="bdRows">${buildRows()}</div>`;
  },
};
A.bdQ = el => { S.bd.q = el.value; part('bdRows', buildRows()); };
A.bdPlat = el => { S.bd.plat = el.dataset.v; redraw(); };
A.fetchBuild = () => dialog('Fetch a build', `<div class="form"><div class="field"><label for="fbSrc">Source</label><select id="fbSrc">${(REAL ? ['Direct address', 'Package repository', 'Object storage', 'Webhook from the pipeline'] : ['Direct URL', 'Package store (Nexus)', 'Object store (S3)', 'Webhook from the pipeline']).map(o => `<option>${o}</option>`).join('')}</select><span class="hint">Sources come from the project file, key <span class="mono">build.source</span>.</span></div><div class="field"><label for="fbPlat">Platform</label><select id="fbPlat"><option>Android</option><option>iOS</option></select></div><div class="field full"><label for="fbUrl">Address of the file</label><input type="text" id="fbUrl" placeholder="https://builds.example.test/app-413.apk" spellcheck="false"><span class="hint">The hub downloads it, checks the checksum, then offers it to hosts.</span></div></div>`, `<button class="btn" data-a="closeDlg">Cancel</button><button class="btn primary" data-a="didConfirm" data-v="Fetch started">Fetch</button>`);
V.build = {
  title: 'Build', crumbs: a => [['Builds', '#/builds'], ['Build ' + a[0].replace('-', ' · ')]],
  render(a) {
    const b = BUILDS.find(x => buildId(x) === a[0]) || BUILDS[2], ok = b.sum === 'verified', targets = DEVICES.filter(d => d.plat === b.plat);
    return `<div class="head"><div><h1 class="row wrap">Build ${b.n} · ${b.ver} ${st(b.sum)}</h1><p class="sub">Sample Shop · ${b.plat} · ${b.type} · ${b.size.toFixed(1)}&nbsp;MB · added ${ago(b.at)} by ${b.src.toLowerCase()}</p></div><div class="acts"><button class="btn" data-a="extInstall" data-v="${buildId(b)}" ${ok ? '' : 'disabled'}>${I('qr')}Install on a phone outside the lab</button><button class="btn primary" data-a="soon" data-v="Download started" ${ok ? '' : 'disabled'}>${I('download')}Download</button></div></div>
${b.sum === 'mismatch' ? `<div class="callout bad" role="alert">${I('x')}<div class="grow"><span class="strong">This file does not match its checksum.</span> It was fetched but may be cut short or altered, so it cannot be installed or used in a run. Fetch it again from the source.</div><button class="btn sm" data-a="soon" data-v="Fetching build ${b.n} again">${I('refresh')}Fetch again</button></div>` : ''}
${b.sum === 'verifying' ? `<div class="callout info" role="status">${I('half')}<span>Transferred. Checking the file against its checksum; this takes a few seconds.</span></div>` : ''}
<div class="split">
  <div class="col loose">
    <section class="panel"><div class="ph"><h2>Where it came from</h2></div><dl class="kv"><dt>Branch</dt><dd class="mono">${esc(b.branch)}</dd><dt>Commit</dt><dd>${esc(b.commit)} <span class="mono muted">8d2a1c9</span></dd><dt>Checksum</dt><dd class="row tight"><span class="mono">sha256 4f1e…a09c</span><button class="btn sm ghost" data-a="copy" data-v="sha256:4f1e0000a09c" data-what="Checksum">${I('copy')}Copy</button></dd><dt>Version</dt><dd>${b.ver} <span class="muted">(build ${b.n})</span></dd></dl></section>
    <section class="panel"><div class="ph"><h2>Changes since build ${b.n - 3}</h2><span class="note">7 commits</span></div><ul class="list">${[['Fix receipt rounding for tips', 'Payments'], ['Search chips: keep selection on back', 'Search'], ['Gift message: 120 character limit', 'Payments'], ['Update translations', 'Platform']].map(c => `<li><span class="grow">${c[0]}</span><span class="tag">${c[1]}</span></li>`).join('')}</ul>
      <div class="col tight">${[['Payments', 4], ['Search', 2], ['Platform', 1]].map(t => `<div class="hbar"><span>${t[0]}</span><span class="stack"><i class="p" style="width:${t[1] / 7 * 100}%"></i></span><span class="num">${t[1]}</span></div>`).join('')}</div></section>
  </div>
  <div class="col loose">
    <section class="panel"><div class="ph"><h2>Ready on hosts</h2><span class="note">A run starts faster when its host already holds the file</span></div><ul class="list">${HOSTS.map((h, i) => `<li><span class="grow strong">${h.name}</span>${!ok ? st('pending', 'Waiting for the file check') : i === 1 ? `<span class="row tight">${phase(62, 100)}<span class="num">Copying 62%</span></span>` : i === 0 ? st('on', 'Cached') : `${st('pending', 'Not cached')}<button class="btn sm" data-a="soon" data-v="Copying to ${h.name}">Copy now</button>`}</li>`).join('')}</ul></section>
    <section class="panel"><div class="ph"><h2>Install on a device</h2><span class="note">${b.plat} devices only</span></div><ul class="list">${targets.map(d => { const has = d.app.code === b.n, can = ok && d.state === 'available' && !has; return `<li><a class="grow" href="#/device/${d.id}">${d.name}</a>${st(d.state)}${has ? `<span class="tag accent">${I('check')}Has it</span>` : `<button class="btn sm" ${can ? '' : 'disabled'} data-a="didConfirm" data-v="Install build ${b.n} on ${d.name}" ${can ? '' : `title="${!ok ? 'File check not passed' : 'Device is ' + ST[d.state][2].toLowerCase()}"`}>Install</button>`}</li>`; }).join('')}</ul></section>
  </div>
</div>`;
  },
};
A.extInstall = el => {
  const g = rng(el.dataset.v.length * 17), cells = Array.from({ length: 21 * 21 }, (_, i) => { const x = i % 21, y = Math.floor(i / 21), eye = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); return eye ? ((x % 14 === 0 || x % 14 === 6 || y % 14 === 0 || y % 14 === 6 || (x % 14 > 1 && x % 14 < 5 && y % 14 > 1 && y % 14 < 5)) ? 1 : 0) : g() > 0.5 ? 1 : 0; });
  dialog('Install on a phone outside the lab', `<div class="row top-al wrap"><svg viewBox="0 0 21 21" width="168" height="168" role="img" aria-label="Install code (drawn placeholder)" style="background:var(--second);border-radius:var(--r-sm);padding:var(--s2);flex:none">${cells.map((c, i) => c ? `<rect x="${i % 21}" y="${Math.floor(i / 21)}" width="1" height="1" fill="var(--main)"/>` : '').join('')}</svg>
<div class="col grow"><p>Scan with the phone's camera. The link behind this code works <span class="strong">once</span> and stops working in <span class="strong num">15:00</span> minutes.</p><p class="muted">It is not a permanent download link, so a photo of this screen is useless tomorrow.</p><button class="btn sm" data-a="soon" data-v="New code made; the old one no longer works">${I('refresh')}Make a new code</button></div></div>`, `<button class="btn" data-a="closeDlg">Close</button>`);
};
