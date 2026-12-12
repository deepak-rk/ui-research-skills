/* world-signal.js: Signal box. The home is a railway line drawn as a run's life, top to bottom like a line diagram:
   the depot (each host's free devices parked on its own siding), a signal where queued runs wait, six stations (one per stage)
   where each running device stands as a train, and three sidings for devices being checked, out of service, and with no signal.
   Its sign is a position-light signal (lamps upright, leaning, flat); its run shape is a journey tape folded at each feature. */
'use strict';
NAV[0][1][0][1] = 'Signal box';
SHAPE_NAME = 'Journey tape'; NIGHTS_TITLE = 'The last five runs, side by side';
const SBVB = 440;
const sbLetter = d => String.fromCharCode(65 + HOSTS.findIndex(h => h.id === d.host));
/* usual time at each stage, in seconds (from the run history); a train that has stood at its station more than twice as long is "held" */
const SBUSUAL = { pulling: 4, restoring: 11, installing: 21, preflight: 6, reporting: 9 };
const sbHeld = r => demo() === 'held' && r.id === 'r2043' ? 360 : (SBUSUAL[r.stage] && r.elapsed > 2 * SBUSUAL[r.stage] + 60 ? r.elapsed : 0);
/* the position-light sign: three lamps in a round head. Upright: clear. Leaning: tail risk. Flat: clash (stop). */
const sbLamps = k => { const p = k === 'clash' ? [[10, 8], [15, 8], [20, 8]] : k === 'tail' ? [[11.4, 11.6], [15, 8], [18.6, 4.4]] : [[15, 3], [15, 8], [15, 13]]; return `<circle class="sh" cx="15" cy="8" r="7.4"/>${p.map(([x, y]) => `<circle class="sl ${k === 'clash' ? 'x' : k === 'tail' ? 't' : 'c'}" cx="${x}" cy="${y}" r="1.75"/>`).join('')}`; };

function sbLine(empty) {
  const k = picK(SBVB, SBVB), fs = fsU(10.5, k, 10.5), fsb = fsU(13, k, 13), f = v => v.toFixed(1), W = SBVB, sh = staleId();
  const tok = 26 / k, rp = Math.max(fs * 2.7, tok + 4), r = Math.min(8, tok * 0.32), xL = fs * 1.4, stX = xL + fs * 1.2, trX = stX + fs * 9.2;
  const hosts = empty ? [] : HOSTS, ds = empty ? [] : DEVICES;
  let g = '', y = fs * 1.5;
  const link = (d, inner, cls) => { const say = devSay(d); return `<a href="#/device/${d.id}" aria-label="${esc(say)}"${cls ? ` class="${cls}"` : ''}><title>${esc(say)}</title>${inner}</a>`; };
  const token = (d, x, cy, kind) => { const ring = kind === 'smoke' ? `<circle class="tk in" cx="${f(x)}" cy="${f(cy)}" r="${f(r * 0.45)}"/>` : '', q = r * 0.5;
    return link(d, `<circle class="halo" cx="${f(x)}" cy="${f(cy)}" r="${f(tok * 0.5)}"/><circle class="tk ${kind}" cx="${f(x)}" cy="${f(cy)}" r="${f(r)}"/>${ring}${kind === 'off' ? `<path class="tkx" d="M${f(x - q)} ${f(cy - q)}l${f(2 * q)} ${f(2 * q)}M${f(x + q)} ${f(cy - q)}l${f(-2 * q)} ${f(2 * q)}"/>` : kind === 'gone' ? qPath(x, cy, r * 0.8) : ''}`); };
  /* a row of tokens after a label, in fives, wrapping on to more rows when the line is full */
  const tokens = (list, kind, x0, y0) => { const per = Math.max(1, Math.floor((W - x0 - fs) / tok)); list.forEach((d, i) => { const row = Math.floor(i / per), col = i % per; g += token(d, x0 + tok * (col + 0.5) + Math.floor(col / 5) * fs * 0.5, y0 + row * tok, kind); }); return Math.max(1, Math.ceil(list.length / per)); };
  /* the depot: the free count, then one siding per host with its free devices parked on it */
  const nf = empty ? 0 : freeCount();
  g += `<text class="sbbig" x="${f(xL - fs * 0.6)}" y="${f(y + fsb * 0.9)}">${nf}</text><text class="sbt" x="${f(xL - fs * 0.6 + String(nf).length * fsb * 1.25 + fs * 0.5)}" y="${f(y + fsb * 0.9)}">free in the depot</text>`;
  y += fsb * 1.6 + fs * 0.6;
  const depotTop = y;
  if (empty) { g += `<text class="sbt" x="${f(stX)}" y="${f(y + fs)}">no host has reported yet</text>`; y += rp; }
  hosts.forEach((h, hi) => {
    const free = sh === h.id ? [] : ds.filter(d => d.host === h.id && d.state === 'available'), label = `${String.fromCharCode(65 + hi)}  ${midCut(h.name, 14)}`;
    g += `<text class="sbh" x="${f(stX)}" y="${f(y + fs * 0.36)}">${esc(label)}</text>`;
    const note = sh === h.id ? `not reporting, ${STALE_MIN} min` : hostHot(h) ? `${hostPeak(h)[1]} ${hostPeak(h)[0]}%` : free.length ? '' : 'none free';
    if (note) g += `<text class="${sh === h.id || !free.length ? 'sbt' : 'sbhot'}" x="${f(trX)}" y="${f(y + fs * 0.36)}">${note}</text>`;
    const rows = free.length ? tokens(free, 'free', note ? trX + note.length * fs * 0.6 + fs : trX, y) : 1;
    g += `<path class="sbsiding${sh === h.id ? ' gone' : ''}" d="M${f(xL)} ${f(y)}H${f(stX - fs * 0.3)}"/>`;
    y += (rows - 1) * tok + rp;
  });
  g += `<path class="sbdepot" d="M${f(xL)} ${f(depotTop - fs * 0.4)}V${f(y - rp + fs * 0.4)}"/>`;
  /* the signal at the depot exit: queued runs wait here */
  const queued = empty ? [] : RUNS.filter(q => q.status === 'queued');
  g += `<g transform="translate(${f(xL - 15 * (fs / 10.5))} ${f(y - 8 * (fs / 10.5))}) scale(${f(fs / 10.5)})" class="sbsig">${sbLamps(queued.length ? 'clash' : 'clear')}</g>`;
  g += `<text class="sbt" x="${f(stX)}" y="${f(y + fs * 0.36)}">${queued.length ? `${plural(queued.length, 'run')} waiting:` : 'no run waiting'}</text>`;
  queued.forEach((q, i) => { const d = dev(q.dev), room = Math.floor((W - trX - fs) / (fs * 0.58)), lab = `${q.name}, for ${sbLetter(d)} · ${midCut(d.name, Math.max(8, room - q.name.length - 9))}`; g += `<a href="#/run/${q.id}" aria-label="${esc(`${q.name}, queued: ${q.wait}`)}"><title>${esc(q.name + ', queued: ' + q.wait)}</title><rect class="halo2" x="${f(trX - 4)}" y="${f(y + i * rp - rp / 2 + 2)}" width="${f(W - trX)}" height="${f(rp - 4)}" rx="4"/><text class="sbq" x="${f(trX)}" y="${f(y + i * rp + fs * 0.36)}">${esc(lab)}</text></a>`; });
  y += Math.max(1, queued.length) * rp;
  /* the main line: a station per stage; a running device stands at its station as a train */
  const top = y, stages = STAGES.slice(1);
  stages.forEach(sg => {
    /* a device on a host that has gone quiet is not drawn as a train: where its run is now is not known, so it waits in "no signal" */
    const trains = empty ? [] : ds.filter(d => d.host !== sh && d.state === 'inuse' && runOf(d) && runOf(d).stage === sg && runOf(d).status === 'running');
    g += `<circle class="sbst" cx="${f(xL)}" cy="${f(y)}" r="${f(fs * 0.42)}"/><text class="sbname" x="${f(stX)}" y="${f(y + fs * 0.36)}">${STAGE_SHORT[sg] || sg}</text>`;
    trains.forEach((d, i) => {
      const run = runOf(d), held = sbHeld(run), gone = sh === d.host, prog = sg === 'executing' ? `${run.done}/${run.total}` : held ? `held ${Math.round(held / 60)} min` : '', room = Math.floor((W - trX - fs * 1.4) / (fs * 0.58)) - prog.length - 4;
      const ty = y + i * rp, lab = `${sbLetter(d)} · ${midCut(d.name, Math.max(8, room))}${prog ? ' · ' + prog : ''}`;
      g += link(d, `<rect class="sbtrain${held ? ' held' : ''}${gone ? ' gone' : ''}" x="${f(trX - fs * 0.5)}" y="${f(ty - rp / 2 + 3)}" width="${f(W - trX + fs * 0.4)}" height="${f(rp - 6)}" rx="${f(fs * 0.5)}"/><text class="sbtt" x="${f(trX)}" y="${f(ty + fs * 0.36)}">${esc(lab)}</text>`, 'sbtr');
    });
    y += Math.max(1, trains.length) * rp;
  });
  g += `<path class="sbmain" d="M${f(xL)} ${f(top - rp / 2)}V${f(y - rp)}"/><path class="sbbuf" d="M${f(xL - fs * 0.7)} ${f(y - rp + fs * 0.9)}H${f(xL + fs * 0.7)}"/>`;
  /* the sidings: being checked, out of service, no signal. Each keeps its place even when empty. */
  y += fs * 0.4;
  [['smoke', 'being checked', d => sh !== d.host && d.state === 'smoke'], ['off', 'out of service', d => sh !== d.host && d.state === 'offline'], ['gone', 'no signal', d => sh === d.host]].forEach(([kind, word, test]) => {
    const list = ds.filter(test);
    g += `<path class="sbspur${kind === 'gone' ? ' gone' : ''}" d="M${f(xL)} ${f(y - rp * 0.5)}Q${f(xL)} ${f(y)} ${f(stX - fs * 0.3)} ${f(y)}"/><text class="sbname" x="${f(stX)}" y="${f(y + fs * 0.36)}">${word}</text>`;
    const rows = list.length ? tokens(list, kind, trX, y) : (g += `<text class="sbt" x="${f(trX)}" y="${f(y + fs * 0.36)}">none</text>`, 1);
    y += (rows - 1) * tok + rp;
  });
  const H = y - rp / 2 + fs * 0.4, say = empty ? 'An empty line: no host has reported a device yet' : `The line: ${nf} free in the depot, ${RUNS.filter(q => q.status === 'running').length} runs on the line, ${queued.length} waiting at the signal`;
  return `<svg class="sbline" style="--fs:${f(fs)}px;--fsb:${f(fsb)}px;width:${Math.round(W * k)}px" viewBox="0 0 ${W} ${f(H)}" role="group" aria-label="${say}">${g}</svg>`;
}
/* the depot in words: which free device is parked on which host */
const sbDepotList = () => `<div class="col tight"><h3>In the depot</h3><ul class="sbdl">${HOSTS.filter(h => staleId() !== h.id).map((h, hi) => { const free = DEVICES.filter(d => d.host === h.id && d.state === 'available'); return free.length ? `<li class="row wrap tight"><span class="xs muted sbdh">${String.fromCharCode(65 + HOSTS.indexOf(h))} ${h.name}</span>${free.map(d => `<a class="sbdc" href="#/device/${d.id}"><span class="st ok">${I('check')}</span><span>${esc(d.name)} <span class="muted">· ${esc(devShort(d))}</span></span></a>`).join('')}</li>` : ''; }).join('')}</ul></div>`;
const sbHero = () => sbLine(false) + sbDepotList();
const sbKey = (inner, w) => [inner, w];
const sbLegend = () => keyRow('sbline sbk', [
  [`<circle class="tk free" cx="10" cy="10" r="6"/>`, 'Free, in the depot'],
  [`<rect class="sbtrain" x="1" y="4" width="18" height="12" rx="3"/>`, 'A train: a run at its station'],
  [`<rect class="sbtrain held" x="1" y="4" width="18" height="12" rx="3"/>`, 'Held: much longer than usual at its station'],
  [`<circle class="tk smoke" cx="10" cy="10" r="6"/><circle class="tk in" cx="10" cy="10" r="2.6"/>`, 'Being checked'],
  [`<circle class="tk off" cx="10" cy="10" r="6"/><path class="tkx" d="M7 7l6 6M13 7l-6 6"/>`, 'Out of service (offline)'],
  ...(staleId() ? [[`<circle class="tk gone" cx="10" cy="10" r="6"/>${qPath(10, 10, 5)}`, 'No signal: host not reporting, last known']] : []),
], 'The line runs down: depot, signal, six stations, sidings. A letter is the host.');
V.home = { title: 'Signal box', demo: [...worldDemo, ['held', 'A run held at a station (preview)']], live: worldLive(sbHero), pic: '#heroBox',
  render: () => worldHome({ title: 'Signal box', heroTitle: 'The line', heroNote: demo() === 'held' ? 'Preview: Install check has stood at install for 6 min' : 'Where every run is in its life', hero: sbHero, legend: sbLegend, stale: 'moved to the "no signal" siding, drawn grey and dashed', firstPic: () => sbLine(true), firstTitle: 'The line is empty', first: 'A host\'s devices appear in the depot as soon as the host reports them.' }) };

setGlyph(sbLamps);

/* the run as a journey tape: the short stages first, then the tests stage folded at each feature. Real time runs along each line;
   a test's block is as long as it took (never narrower than a fingertip), and the line starts with the minute it reached. */
constel = function (run, sc) {
  const feats = [...new Set(sc.map(s => s.feature))], longest = Math.max(...feats.map(f => sc.filter(s => s.feature === f).reduce((a, s) => a + s.secs, 0))), pxs = 420 / longest;
  /* the minute each line starts. In a live run the lengths of the tests done so far are scaled to the time the tests stage has really taken,
     and a feature not reached yet says so instead of a minute. */
  const ran = s => s.status !== 'pending' && s.status !== 'running', doneSecs = sc.filter(ran).reduce((a, s) => a + s.secs, 0);
  const k = run.live && doneSecs ? Math.min(1, Math.max(0, run.elapsed - 42) / doneSecs) : 1;
  let t = 0; const rows = feats.map(f => { const g = sc.filter(s => s.feature === f), at = t, reached = g.some(s => s.status !== 'pending'); t += g.reduce((a, s) => a + (ran(s) ? s.secs : 0), 0) * k; return { f, g, at, reached }; });
  const stg = stageRows(run, sc).filter(x => x.key !== 'executing');
  return `<div class="sbtape" role="group" aria-label="Scenarios as a journey tape: the run in real time, folded at each feature; a block is as long as its test took">
<ol class="sbstages" aria-label="The stages before and after the tests">${stg.map(x => `<li class="${x.k}"><span class="strong">${STAGE_SHORT[x.key] || x.name}</span><span class="xs muted">${x.k === 'pending' ? 'not yet' : x.k === 'skipped' ? 'skipped' : x.k === 'running' ? 'now' : dur(x.took)}</span></li>`).join('')}</ol>
${rows.map(r => `<div class="sbfold">${conHead(r.f, r.g)}<div class="sbrow"><span class="xs muted num sbat">${r.reached ? `+${Math.floor(r.at / 60)} min` : 'not yet'}</span><span class="sbblocks">${r.g.map(s => `<button class="sbb ${s.status}" ${markAttrs(s)} style="width:${Math.round((s.status === 'pending' ? 30 : s.secs) * pxs)}px">${s.status === 'failed' || s.status === 'broken' ? `<span class="num" aria-hidden="true">${s.n + 1}</span>` : ''}</button>`).join('')}</span></div></div>`).join('')}</div>
<div class="legend" aria-hidden="true"><span><i class="sbb passed sbkey"></i>Passed: as long as it took</span><span><i class="sbb failed sbkey">7</i>Failed: a red block with its number</span><span><i class="sbb broken sbkey">7</i>Could not run: hatched, with its number</span><span><i class="sbb skipped sbkey"></i>Skipped: a dashed gap</span>${run.live ? '<span><i class="sbb running sbkey"></i>Running now</span><span><i class="sbb pending sbkey"></i>Not started</span>' : ''}<span>Each line is one feature; it starts with the minute the run reached it.</span></div>`;
};
