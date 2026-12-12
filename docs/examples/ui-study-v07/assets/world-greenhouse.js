/* world-greenhouse.js: you tend a lab. Seen from above: a bench is a host, a plant is a device.
   A free device is a healthy plant; a flower opens as its run goes; a device with an old build droops; an offline one has wilted. */
'use strict';
NAV[0][1][0][1] = 'Greenhouse';
SHAPE_NAME = 'Seed trays'; NIGHTS_TITLE = 'The last five runs, side by side';

/* one plant. o = { fs, fsb, short }: its two label sizes in drawing units, and whether there is only room for the short wording.
   On a host that has gone quiet the same plant is drawn as a grey outline: what it was, not what it is. */
function plantSvg(d, x, y, o) {
  const run = runOf(d), behind = d.app.code < 412, gone = isStale(d); let s = '';
  if (d.state === 'available') { const n = behind ? 4 : 6; for (let k = 0; k < n; k++) s += `<ellipse class="leaf${behind ? ' dry' : ''}" cx="${x}" cy="${y - 19}" rx="6.5" ry="13" transform="rotate(${k * 360 / n + (behind ? 45 : 0)} ${x} ${y})"/>`; s += `<circle class="pot" cx="${x}" cy="${y}" r="7"/>`; }
  else if (d.state === 'inuse') { const n = run && run.total ? Math.round(run.done / run.total * 8) : 0; for (let k = 0; k < 8; k++) s += `<ellipse class="${k < n ? 'petal' : 'bud'}" cx="${x}" cy="${y - 20}" rx="6.5" ry="13" transform="rotate(${k * 45} ${x} ${y})"/>`; s += `<circle class="heart" cx="${x}" cy="${y}" r="7.5"/>`; }
  else if (d.state === 'offline') s += `<circle class="potoff" cx="${x}" cy="${y}" r="11"/><path class="wilt" d="M${x - 5} ${y - 9}q-17 3 -19 22M${x + 6} ${y - 8}q17 5 18 23M${x} ${y + 11}q-3 14 -12 19"/><path class="wx" d="M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8"/>`;
  else s += `<circle class="potfix" cx="${x}" cy="${y}" r="15"/><path class="fixl" d="M${x - 9} ${y + 5}l14 -14M${x - 4} ${y + 10}l14 -14M${x - 11} ${y - 2}l9 -9"/>`;
  const needs = behind && d.state === 'available' && !gone;
  return `<a${gone ? ' class="gone"' : ''} href="#/device/${d.id}" aria-label="${esc(devSay(d))}${needs ? ', its app is a build behind' : ''}"><title>${esc(devSay(d))}</title><circle class="grabc" cx="${x}" cy="${y}" r="38"/>${s}<text class="pn" x="${x}" y="${(y + 38 + o.fsb).toFixed(1)}">${code(d.id)}</text><text class="ps${gone ? '' : d.state === 'inuse' ? ' run' : d.state === 'offline' ? ' bad' : ''}" x="${x}" y="${(y + 41 + o.fsb + o.fs).toFixed(1)}">${needs ? (o.short ? 'needs 412' : 'needs build 412') : devLine(d)}</text></a>`;
}
/* The glasshouse is drawn for the width it gets, not shrunk to it. With room, a bench holds five plants to a row;
   on a phone it holds three, so every plant and label stays at full size and the picture grows downward instead. */
function glasshouse(empty) {
  const stack = picW() < 520, W = stack ? 340 : 640, k = picK(W, stack ? 400 : 760), fs = fsU(10.5, k, 11), fsb = fsU(12, k, 13);
  const PER = stack ? 3 : 5, pitch = stack ? 108 : 119, x0 = stack ? 62 : 82, bx = stack ? 10 : 20, pad = stack ? 2 : 6, top = (stack ? 50 : 43) + fsb, rowH = 88 + fs + fsb, tail = 51 + fs + fsb, o = { fs, fsb, short: stack };
  let g = '', y = stack ? 14 : 20;
  (empty ? [{ none: true, name: 'No host has reported yet' }] : HOSTS).forEach(h => { const ds = h.none ? [] : DEVICES.filter(d => d.host === h.id), rows = Math.max(1, Math.ceil(ds.length / PER)), bh = top + (rows - 1) * rowH + tail, gone = staleId() === h.id, hot = !h.none && !gone && hostHot(h);
    g += `<rect class="bench${hot ? ' hot' : ''}${gone ? ' gone' : ''}" x="${bx}" y="${y.toFixed(1)}" width="${W - 2 * bx}" height="${bh.toFixed(1)}" rx="12"/><text class="bh" x="${bx + 14}" y="${(y + 7 + fsb).toFixed(1)}">${h.name}</text><text class="bs${hot ? ' bad' : gone ? ' warn' : ''}" x="${W - bx - 14}" y="${(y + 7 + fsb).toFixed(1)}" text-anchor="end">${h.none ? '' : gone ? goneLine() : hot ? 'too warm: ' + hotLine(h) : loadLine(h)}</text>`;
    if (h.none) for (let i = 0; i < 3; i++) g += `<circle class="potnone" cx="${x0 + i * pitch}" cy="${(y + top).toFixed(1)}" r="12"/>`;
    ds.forEach((d, i) => { g += plantSvg(d, x0 + (i % PER) * pitch, +(y + top + Math.floor(i / PER) * rowH).toFixed(1), o); });
    y += bh + 14; });
  const H = Math.ceil(y - 14 + (stack ? 14 : 20));
  let frame = `<rect class="glass" x="${pad}" y="${pad}" width="${W - 2 * pad}" height="${H - 2 * pad}" rx="14"/>`;
  for (let x = 58; x < W - pad; x += 52) frame += `<path class="bar" d="M${x} ${pad}V${H - pad}"/>`;
  return `<svg class="gh${stack ? ' stack' : ''}" style="--fs:${fs.toFixed(1)}px;--fsb:${fsb.toFixed(1)}px" viewBox="0 0 ${W} ${H}" role="group" aria-label="${empty ? 'An empty glasshouse: one bench, three empty pots' : 'The glasshouse from above: a bench for each host, a plant for each device'}">${frame}${g}</svg>`;
}
const ghLegend = () => `<div class="legend" aria-hidden="true"><span><svg class="gh" viewBox="0 0 30 30"><ellipse class="leaf" cx="15" cy="7" rx="3" ry="6"/><ellipse class="leaf" cx="15" cy="7" rx="3" ry="6" transform="rotate(120 15 15)"/><ellipse class="leaf" cx="15" cy="7" rx="3" ry="6" transform="rotate(240 15 15)"/></svg>Free and healthy</span><span><svg class="gh" viewBox="0 0 30 30"><ellipse class="petal" cx="15" cy="7" rx="3" ry="6"/><ellipse class="petal" cx="15" cy="7" rx="3" ry="6" transform="rotate(90 15 15)"/><ellipse class="bud" cx="15" cy="7" rx="3" ry="6" transform="rotate(180 15 15)"/><ellipse class="bud" cx="15" cy="7" rx="3" ry="6" transform="rotate(270 15 15)"/></svg>A flower opens as the run goes</span><span><svg class="gh" viewBox="0 0 30 30"><ellipse class="leaf dry" cx="15" cy="7" rx="3" ry="6" transform="rotate(45 15 15)"/><ellipse class="leaf dry" cx="15" cy="7" rx="3" ry="6" transform="rotate(225 15 15)"/></svg>Drooping: its app is a build behind</span><span><svg class="gh" viewBox="0 0 30 30"><circle class="potoff" cx="15" cy="15" r="7"/></svg>Wilted: offline</span><span><svg class="gh" viewBox="0 0 30 30"><circle class="potfix" cx="15" cy="15" r="8"/><path class="fixl" d="M10.2 17.6l7.4 -7.4M12.8 20.2l7.4 -7.4M9.2 13.8l4.6 -4.6"/></svg>Striped pot: maintenance</span>${staleId() ? `<span><svg class="gh" viewBox="0 0 30 30"><g class="gone"><ellipse class="leaf" cx="15" cy="7" rx="3" ry="6"/><ellipse class="leaf" cx="15" cy="7" rx="3" ry="6" transform="rotate(120 15 15)"/><ellipse class="leaf" cx="15" cy="7" rx="3" ry="6" transform="rotate(240 15 15)"/></g></svg>Grey outline: last known, host not reporting</span>` : ''}</div>`;
V.home = { title: 'Greenhouse', demo: worldDemo, live: worldLive(glasshouse), pic: '#heroBox',
  render: () => worldHome({ title: 'Greenhouse', heroTitle: 'The glasshouse, right now', heroNote: `${DEVICES.length} plants on ${HOSTS.length} benches`, hero: glasshouse, legend: ghLegend, stale: 'drawn as grey outlines', firstPic: () => glasshouse(true), firstTitle: 'The benches are empty', first: 'Each device gets a pot on its host\'s bench as soon as the host reports it.' }) };

/* the sign: one seedling has the pot to itself; two lean together; two cross */
const sprout = (x, cls) => `<path class="sp ${cls}" d="M${x} 15V8M${x} 9.5q-4.6 -.4 -5.4 -5q4.6 .2 5.4 5M${x} 8.5q4.6 -.4 5.4 -5q-4.6 .2 -5.4 5"/>`;
setGlyph(k => k === 'clash' ? `<path class="sp x" d="M9 15L20 4M21 15L10 4"/><path class="sp x" d="M20 4q-4.4 -.2 -5 4.2q4 .4 5 -4.2M10 4q4.4 -.2 5 4.2q-4 .4 -5 -4.2"/>` : k === 'tail' ? sprout(9.5, 'a') + sprout(20.5, 'b') + '<circle class="touch" cx="15" cy="5.6" r="2"/>' : sprout(15, 'b'));

/* a run as seed trays: one tray per feature, one seedling per scenario. Did each one come up? */
const SEED = { passed: '<path d="M8 14V8M8 9.4q-4.4 -.2 -5 -4.6q4.4 0 5 4.6M8 8.4q4.4 -.2 5 -4.6q-4.4 0 -5 4.6"/>', failed: '<path d="M6 14V9q0 -4 5 -3.4M4.6 3.4l5 5M9.6 3.4l-5 5"/>', broken: '<circle cx="8" cy="9" r="3.4"/>', skipped: '', pending: '', running: '<path d="M8 14V8M8 9.4q-4.4 -.2 -5 -4.6q4.4 0 5 4.6M8 8.4q4.4 -.2 5 -4.6q-4.4 0 -5 4.6"/>' };
constel = function (run, sc) {
  const feats = [...new Set(sc.map(s => s.feature))], cell = (k, attrs) => `<button class="cell ${k}" ${attrs}><svg viewBox="0 0 16 16" aria-hidden="true">${SEED[k]}</svg></button>`, sw = k => `<span class="cell ${k}" aria-hidden="true"><svg viewBox="0 0 16 16">${SEED[k]}</svg></span>`;
  return `<div class="constel" role="group" aria-label="Scenarios as seedlings: one tray per feature, in run order">${feats.map(f => { const g = sc.filter(s => s.feature === f); return `<div class="con">${conHead(f, g)}<div class="tray">${g.map(s => cell(s.status, markAttrs(s))).join('')}</div></div>`; }).join('')}</div>
<div class="legend"><span>${sw('passed')}Came up: passed</span><span>${sw('failed')}Withered: failed</span><span>${sw('broken')}Never sprouted: could not run</span><span>${sw('skipped')}Left empty: skipped</span>${run.live ? `<span>${sw('running')}Coming up now</span><span>${sw('pending')}Not sown yet</span>` : ''}</div>`;
};
