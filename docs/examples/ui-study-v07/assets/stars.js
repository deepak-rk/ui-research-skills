/* stars.js: the run page's signature. Each scenario is a star; each feature is a constellation, joined in run order.
   A bigger star took longer. The bars from v04 stay one click away, because a bar's height is easier to compare than a star's size. */
'use strict';
S.rt.shape = 'stars';
let SHAPE_NAME = 'Stars', NIGHTS_TITLE = 'The same sky, the last five runs';   /* another idea may rename its run shape */

/* where the stars of one constellation sit, in a 100 x 100 box: a zigzag for a few, a horseshoe for many */
function starLayout(k, seed) {
  const g = rng(seed), pts = [];
  if (k <= 6) { for (let i = 0; i < k; i++) pts.push([k === 1 ? 50 : 8 + i * 84 / (k - 1), 50 + (i % 2 ? 1 : -1) * (12 + g() * 16)]); return pts; }
  const top = Math.ceil(k / 2), bot = k - top;
  for (let i = 0; i < top; i++) pts.push([8 + i * 84 / (top - 1), 26 + (g() - 0.5) * 24]);
  for (let i = 0; i < bot; i++) pts.push([92 - (bot === 1 ? 42 : i * 84 / (bot - 1)), 76 + (g() - 0.5) * 24]);
  return pts;
}
const FSEED = f => 31 + FEATURES.findIndex(x => x[0] === f) * 7;

function constel(run, sc) {
  const max = Math.max(...sc.map(s => s.secs)), feats = [...new Set(sc.map(s => s.feature))];
  return `<div class="constel" role="group" aria-label="Scenarios as stars: one constellation per feature, joined in run order; a bigger star took longer">${feats.map(f => {
    const g = sc.filter(s => s.feature === f), pts = starLayout(g.length, FSEED(f)), pass = g.filter(s => s.status === 'passed').length, bad = g.filter(s => s.status === 'failed' || s.status === 'broken').length;
    return `<div class="con"><div class="row tight"><span class="strong">${f}</span><span class="num xs muted">${pass}/${g.length}</span>${bad ? `<span class="st bad xs">${I('alert')}${bad} did not pass</span>` : ''}</div>
<div class="sky2"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/></svg>${g.map((s, i) => `<button class="star ${s.status}" style="left:${pts[i][0].toFixed(1)}%;top:${pts[i][1].toFixed(1)}%;--d:${(s.status === 'pending' ? 6 : 6 + s.secs / max * 11).toFixed(1)}px" data-a="rtOpen" data-v="${s.id}" aria-pressed="${S.rt.open === s.id}" aria-label="${s.n + 1}. ${esc(s.name)}: ${ST[s.status][2].toLowerCase()}${s.status === 'pending' || s.status === 'skipped' ? '' : ', ' + s.secs + ' s'}" title="${s.n + 1}. ${esc(s.name)} · ${ST[s.status][2]}${s.status === 'pending' || s.status === 'skipped' ? '' : ' · ' + s.secs + ' s'}"><i class="dot"></i>${s.status === 'failed' || s.status === 'broken' ? `<span class="num">${s.n + 1}</span>` : ''}</button>`).join('')}</div></div>`; }).join('')}</div>
<div class="legend"><span><i class="star passed" style="--d:9px;position:relative;transform:none"><i class="dot"></i></i>Passed</span><span><i class="star failed" style="--d:9px;position:relative;transform:none"><i class="dot"></i></i>Failed</span><span><i class="star broken" style="--d:9px;position:relative;transform:none"><i class="dot"></i></i>Could not run</span><span><i class="star skipped" style="--d:9px;position:relative;transform:none"><i class="dot"></i></i>Skipped</span>${run.live ? `<span><i class="star running" style="--d:9px;position:relative;transform:none"><i class="dot"></i></i>Running now</span><span><i class="star pending" style="--d:7px;position:relative;transform:none"><i class="dot"></i></i>Not started</span>` : ''}<span>A bigger star took longer. Stars are joined in run order.</span></div>`;
}

/* the same sky on earlier nights. A star that keeps changing colour is a flaky test. */
const NIGHTS = [['This run', 'r2038'], ['Tue', 'r2034'], ['Mon', 'r2037'], ['Sun', 'r2035'], ['Sat', 'r2040']];
function nightStatus(s, n) { return n === 0 ? s.status : s.n === 23 ? (n % 2 ? 'passed' : 'failed') : s.n === 32 ? (n === 1 ? 'failed' : 'passed') : s.n === 7 && n === 3 ? 'failed' : 'passed'; }
function nightSvg(n) {
  const total = SCEN.length; let x0 = 0, out = '';
  FEATURES.forEach(([f]) => { const g = SCEN.filter(s => s.feature === f), w = g.length / total * 100, pts = starLayout(g.length, FSEED(f)).map(p => [x0 + 2 + p[0] / 100 * (w - 4), 8 + p[1] / 100 * 44]);
    out += `<polyline points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/>`;
    g.forEach((s, i) => { const k = nightStatus(s, n), [x, y] = pts[i]; out += k === 'failed' ? `<circle class="f" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>` : k === 'broken' ? `<rect class="b" x="${(x - 2.2).toFixed(1)}" y="${(y - 2.2).toFixed(1)}" width="4.4" height="4.4" transform="rotate(45 ${x.toFixed(1)} ${y.toFixed(1)})"/>` : k === 'skipped' ? `<circle class="s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2"/>`; });
    x0 += w; });
  return `<svg viewBox="0 0 100 60" aria-hidden="true">${out}</svg>`;
}
function nights() {
  const flips = s => NIGHTS.reduce((c, _, n) => c + (n && (nightStatus(s, n) === 'passed') !== (nightStatus(s, n - 1) === 'passed') ? 1 : 0), 0);
  const flaky = SCEN.filter(s => flips(s) >= 3), fresh = SCEN.filter(s => nightStatus(s, 0) !== 'passed' && nightStatus(s, 0) !== 'skipped' && nightStatus(s, 1) === 'passed' && flips(s) < 3);
  return `<div class="nights"><h2>${NIGHTS_TITLE}</h2><ol>${NIGHTS.map((nt, n) => { const bad = SCEN.filter(s => ['failed', 'broken'].includes(nightStatus(s, n))).length; return `<li><a href="#/run/${nt[1]}" aria-label="${nt[0]}: ${bad} did not pass">${nightSvg(n)}<span class="xs"><span class="strong">${nt[0]}</span> <span class="muted num">${bad ? bad + ' did not pass' : 'all passed'}</span></span></a></li>`; }).join('')}</ol>
<p class="xs">${flaky.map(s => `<span class="strong">Scenario ${s.n + 1}, “${esc(s.name)}”</span>, changed result ${flips(s)} times in 5 runs: that is a flaky test, not a new bug.`).join(' ')} ${fresh.length ? `New in this run: ${fresh.map(s => `scenario ${s.n + 1}`).join(' and ')}.` : ''}</p></div>`;
}

const barsShape = spectrum;
spectrum = function (run, sc) {
  const b = (v, ic, l) => `<button data-a="rtShape" data-v="${v}" aria-pressed="${S.rt.shape === v}">${I(ic)}${l}</button>`;
  return `<div class="row wrap"><div class="seg" role="group" aria-label="Draw the run as">${b('stars', 'orbit', SHAPE_NAME)}${b('bars', 'chart', 'Bars')}</div><span class="xs muted">${sc.length} scenarios in ${plural(new Set(sc.map(s => s.feature)).size, 'feature')}. Pick one to open it.</span></div>`
    + (S.rt.shape === 'bars' ? barsShape(run, sc) : constel(run, sc));
};
const baseRunRender = V.run.render;
V.run.render = function (a) {
  const html = baseRunRender(a), run = runInfo(a[0]);
  if ((a[1] || 'overview') !== 'overview' || run.live || run.status === 'passed') return html;
  return html.replace(/<\/div>$/, `<section class="panel" aria-label="The last five runs">${nights()}</section></div>`);
};
A.rtShape = el => { S.rt.shape = el.dataset.v; redraw(); };
