/* world-hive.js: a cell for every device, a frame for every host. A cell fills as its run goes.
   An empty cell says how long it stays free. The same picture still reads at hundreds of cells. */
'use strict';
NAV[0][1][0][1] = 'Hive';
SHAPE_NAME = 'Comb'; NIGHTS_TITLE = 'The last five runs, side by side';
const hexP = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => { const a = (i * 60 - 90) * Math.PI / 180; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }).join(' ');

/* The comb is drawn for the width it gets, not shrunk to it. Each host is a frame: a top bar with its comb hanging from it.
   Frames stand side by side and go to a new row when the line is full, and each row of frames is centred. On a phone they stand
   one under the other, each a comb of rows of three and two, with larger cells so the labels still fit. Nothing is placed by hand. */
function comb(empty) {
  if (demo() === 'large' && !empty) return combLarge();
  const stack = picW() < 440, VB = stack ? 340 : 470, k = picK(VB, stack ? 400 : 470), fs = fsU(10.5, k, 11), fsb = fsU(12, k, 13);
  const R = stack ? 52 : 45, W = Math.sqrt(3) * R, gap = 16, edge = stack ? 14 : 2, head = stack ? fsb + 20 : fsb + fs + 24;
  /* where each cell of a frame goes, in cell widths and rows; the odd rows are set in by half a cell, so the rows lock together */
  const place = m => { const out = [];
    if (stack) for (let r = 0, left = m; left > 0; r++) { const n = Math.min(left, r % 2 ? 2 : 3); for (let i = 0; i < n; i++) out.push([i + (r % 2 ? 0.5 : 0), r]); left -= n; }
    else { const per = m <= 2 ? m : Math.min(5, Math.ceil(m / 2)); for (let i = 0; i < m; i++) { const r = Math.floor(i / per); out.push([i % per + (r % 2 ? 0.5 : 0), r]); } }
    return out; };
  /* first what each frame needs, then the rows of frames */
  const frames = (empty ? [{ none: true, name: 'No host has reported yet' }] : HOSTS).map(h => { const ds = h.none ? [] : DEVICES.filter(d => d.host === h.id), slots = h.none ? [[0, 0], [1, 0], [0.5, 1]] : place(ds.length), cols = Math.max(1, ...slots.map(s => s[0] + 1)), rows = Math.max(1, ...slots.map(s => s[1] + 1));
    return { h, ds, slots, cols, w: stack ? VB - 2 * edge : cols * W, tall: head + 2 * R + (rows - 1) * 1.5 * R + 4 }; });
  const lines = [];
  frames.forEach(f => { const l = lines[lines.length - 1]; if (!l || stack || l.w + gap + f.w > VB - 2 * edge + 0.5) lines.push({ row: [f], w: f.w }); else { l.row.push(f); l.w += gap + f.w; } });
  let g = '', defs = '', y = 4;
  lines.forEach(l => { let x = (VB - l.w) / 2;
    l.row.forEach(f => { const h = f.h, gone = staleId() === h.id, hot = !h.none && !gone && hostHot(h), x0 = x + (f.w - f.cols * W) / 2 + W / 2, top = y + head + R, load = h.none ? '' : gone ? goneLine() : hot ? hotLine(h) : loadLine(h), lc = hot ? ' bad' : gone ? ' warn' : '';
      g += `<text class="bh" x="${x.toFixed(1)}" y="${(y + fsb).toFixed(1)}">${h.name}</text>` + (stack ? `<text class="bs${lc}" x="${(x + f.w).toFixed(1)}" y="${(y + fsb).toFixed(1)}" text-anchor="end">${load}</text>` : `<text class="bs${lc}" x="${x.toFixed(1)}" y="${(y + fsb + fs + 4).toFixed(1)}">${load}</text>`)
        + `<rect class="fbar${hot ? ' hot' : ''}${gone || h.none ? ' gone' : ''}" x="${x.toFixed(1)}" y="${(y + head - 11).toFixed(1)}" width="${f.w.toFixed(1)}" height="5" rx="2.5"/>`;
      if (h.none) f.slots.forEach(s => { g += `<polygon class="cellh c-none" points="${hexP(x0 + s[0] * W, top + s[1] * R * 1.5, R - 2)}"/>`; });
      f.ds.forEach((d, i) => { const cx = x0 + f.slots[i][0] * W, cy = top + f.slots[i][1] * R * 1.5, pts = hexP(cx, cy, R - 2), run = runOf(d), st = gone ? 'gone' : d.state; let fill = '';
        if (st === 'inuse') { const p = run && run.total ? run.done / run.total : 0, id = 'hc' + d.id, ly = (cy + R - 2 * R * Math.max(0.06, p)).toFixed(1); defs += `<clipPath id="${id}"><polygon points="${pts}"/></clipPath>`; fill = `<rect class="honey" clip-path="url(#${id})" x="${(cx - R).toFixed(1)}" y="${ly}" width="${2 * R}" height="${2 * R}"/><path class="level" clip-path="url(#${id})" d="M${(cx - R).toFixed(1)} ${ly}h${2 * R}"/>`; }
        if (st === 'maintenance') { const id = 'hc' + d.id; defs += `<clipPath id="${id}"><polygon points="${pts}"/></clipPath>`; fill = `<path class="stripe" clip-path="url(#${id})" d="${[-2, -1, 0, 1, 2].map(j => `M${(cx + j * 22 - 26).toFixed(1)} ${(cy + R).toFixed(1)}l52 ${-2 * R}`).join('')}"/>`; }
        g += `<a href="#/device/${d.id}" aria-label="${esc(devSay(d))}"><title>${esc(devSay(d))}</title>${fill}<polygon class="cellh c-${st}" points="${pts}"/>${st === 'offline' ? `<path class="wx" d="M${(cx - 6).toFixed(1)} ${(cy - 28).toFixed(1)}l12 12M${(cx + 6).toFixed(1)} ${(cy - 28).toFixed(1)}l-12 12"/>` : ''}<text class="pn" x="${cx.toFixed(1)}" y="${(cy - 2).toFixed(1)}">${code(d.id)}</text><text class="ps${st === 'inuse' ? ' run' : st === 'offline' ? ' bad' : ''}" x="${cx.toFixed(1)}" y="${(cy + 4 + fs).toFixed(1)}">${st === 'maintenance' ? 'maint.' : devLine(d)}</text></a>`; });
      x += f.w + gap; });
    y += Math.max(...l.row.map(f => f.tall)) + gap; });
  return `<svg class="hv${stack ? ' stack' : ''}" style="--fs:${fs.toFixed(1)}px;--fsb:${fsb.toFixed(1)}px" viewBox="0 0 ${VB} ${Math.ceil(y - gap + 4)}" role="group" aria-label="${empty ? 'An empty comb: one frame, three empty cells' : 'The comb: a frame for each host, a cell for each device'}"><defs>${defs}</defs>${g}</svg>`;
}
/* The scribble's promise, kept: the same picture with a hundred devices. The devices in it are invented, and only the picture changes;
   it is one of the states in "Show state". Each cell still says its state by shape: empty, filled, dashed with a cross, striped. */
function combLarge() {
  const stack = picW() < 440, VB = stack ? 340 : 470, k = picK(VB, stack ? 400 : 470), fs = fsU(10.5, k, 11), fsb = fsU(12, k, 13), r = 12.5, w = Math.sqrt(3) * r, next = rng(4242), cols = stack ? 1 : 2, fh = fsb + 22 + r * 2.5 + 16, tot = { available: 0, inuse: 0, offline: 0, maintenance: 0 };
  let g = '';
  for (let f = 0; f < 5; f++) { const fx = (stack ? 14 : 4) + (f % cols) * 236, fy = 4 + Math.floor(f / cols) * fh; let free = 0, cells = '';
    for (let i = 0; i < 20; i++) { const v = next(), st = v < 0.7 ? 'available' : v < 0.88 ? 'inuse' : v < 0.94 ? 'offline' : 'maintenance', row = i < 10 ? 0 : 1, cx = fx + r + (i % 10) * w + (row ? w / 2 : 0), cy = fy + fsb + 22 + row * r * 1.5; tot[st]++; if (st === 'available') free++;
      cells += `<polygon class="cells c-${st}${st === 'inuse' ? ' busy' : ''}" points="${hexP(cx, cy, r - 1.5)}"/>${st === 'offline' ? `<path class="wx thin" d="M${(cx - 3).toFixed(1)} ${(cy - 3).toFixed(1)}l6 6M${(cx + 3).toFixed(1)} ${(cy - 3).toFixed(1)}l-6 6"/>` : st === 'maintenance' ? `<path class="stripe" d="M${(cx - 5).toFixed(1)} ${(cy + 6).toFixed(1)}l7 -12M${(cx - 1).toFixed(1)} ${(cy + 7).toFixed(1)}l7 -12"/>` : ''}`; }
    g += `<text class="bh" x="${fx}" y="${(fy + fsb).toFixed(1)}">host-${pad(f + 1)}</text><text class="bs" x="${(fx + 10.5 * w).toFixed(1)}" y="${(fy + fsb).toFixed(1)}" text-anchor="end">${free} of 20 free</text><rect class="fbar" x="${fx}" y="${(fy + fsb + 5).toFixed(1)}" width="${(10.5 * w).toFixed(1)}" height="3" rx="1.5"/>${cells}`; }
  const say = `${tot.available} free, ${tot.inuse} in use, ${tot.offline} offline, ${tot.maintenance} in maintenance`;
  return `<svg class="hv${stack ? ' stack' : ''}" style="--fs:${fs.toFixed(1)}px;--fsb:${fsb.toFixed(1)}px" viewBox="0 0 ${VB} ${Math.ceil(4 + Math.ceil(5 / cols) * fh)}" role="img" aria-label="A preview of the comb with 100 invented devices on 5 hosts: ${say}">${g}</svg>
<p class="xs muted">A preview with invented devices, to show the comb at 100: ${say}. The rest of this page still describes the 12 real ones.</p>`;
}
/* the same picture at a glance, for the key: every device a small cell, grouped by host */
function combSmall() {
  const r = 9, w = Math.sqrt(3) * r; let g = '', x = 12;
  HOSTS.forEach(h => { const ds = DEVICES.filter(d => d.host === h.id), gone = staleId() === h.id; ds.forEach((d, i) => { const cx = x + i * w, run = runOf(d); g += `<polygon class="cells c-${gone ? 'gone' : d.state}${run && !gone ? ' busy' : ''}" points="${hexP(cx, 14, r - 1)}"/>`; }); x += ds.length * w + 14; });
  return `<svg class="hv hvsmall" viewBox="0 0 280 28" aria-hidden="true">${g}</svg>`;
}
const hvKey = (cls, extra) => `<svg class="hv" viewBox="0 0 24 24"><polygon class="cells ${cls}" points="${hexP(12, 12, 9)}"/>${extra || ''}</svg>`;
const hvLegend = () => `<div class="legend" aria-hidden="true"><span>${hvKey('c-available')}Free: says until when</span><span>${hvKey('c-inuse busy')}Filling: a run in progress</span><span>${hvKey('c-offline', '<path class="wx thin" d="M9.4 9.4l5.2 5.2M14.6 9.4l-5.2 5.2"/>')}Dashed, with a cross: offline</span><span>${hvKey('c-maintenance', '<path class="stripe" d="M8 17l6 -10M12 18l5 -8"/>')}Striped: maintenance</span>${staleId() ? `<span>${hvKey('c-gone')}Grey dashes: last known, host not reporting</span>` : ''}<span class="row tight">At a glance: ${combSmall()}</span></div>`;
V.home = { title: 'Hive', demo: [...worldDemo, ['large', 'A large lab (100 devices)']], live: worldLive(comb), pic: '#heroBox',
  render: () => worldHome({ title: 'Hive', heroTitle: 'The comb, right now', heroNote: demo() === 'large' ? '100 cells on 5 frames: a preview' : `${DEVICES.length} cells on ${HOSTS.length} frames`, hero: comb, legend: hvLegend, stale: 'drawn in grey dashes', firstPic: () => comb(true), firstTitle: 'The comb is empty', first: 'Each device gets a cell on its host\'s frame as soon as the host reports it.' }) };

/* the sign: a cell to itself; a cell with a seam; a cell two runs are both filling */
setGlyph(k => { const p = hexP(15, 8, 7.4); return k === 'clash' ? `<path class="hl" d="M15 0.6L8.6 4.3V11.7L15 15.4Z"/><path class="hr" d="M15 0.6L21.4 4.3V11.7L15 15.4Z"/><polygon class="a" points="${p}"/><path class="seam x" d="M15 1l-2 3.4l3.6 3l-3.4 3l2 4.4"/>` : k === 'tail' ? `<polygon class="b" points="${p}"/><path class="seam t" d="M15 2.4V13.6"/>` : `<polygon class="b" points="${p}"/>`; });

/* a run as capped cells: one cell per scenario, one stretch of comb per feature, in rows of five and four so the rows lock together */
const HEXPTS = '13,2.2 23.96,8.1 23.96,19.9 13,25.8 2.04,19.9 2.04,8.1';
const hexIn = k => `<svg viewBox="0 0 26 28" aria-hidden="true"><polygon points="${HEXPTS}"/>${k === 'failed' ? '<path class="crack" d="M13 4.6l-2.6 5.4l5 3.8l-4.8 4l2.4 5.6"/>' : k === 'broken' ? '<circle cx="13" cy="14" r="3"/>' : ''}</svg>`;
constel = function (run, sc) {
  const feats = [...new Set(sc.map(s => s.feature))], cell = s => `<button class="hexc ${s.status}" ${markAttrs(s)}>${hexIn(s.status)}</button>`, sw = k => `<span class="hexc ${k}" aria-hidden="true">${hexIn(k)}</span>`;
  const rows = g => { const out = []; for (let i = 0, n = 5; i < g.length; i += n, n = 9 - n) out.push(g.slice(i, i + n)); return out; };
  return `<div class="constel" role="group" aria-label="Scenarios as cells: one stretch of comb per feature, in run order">${feats.map(f => { const g = sc.filter(s => s.feature === f); return `<div class="con">${conHead(f, g)}<div class="hexes">${rows(g).map((r, i) => `<div class="hexrow${i % 2 ? ' odd' : ''}">${r.map(cell).join('')}</div>`).join('')}</div></div>`; }).join('')}</div>
<div class="legend"><span>${sw('passed')}Capped: passed</span><span>${sw('failed')}Cracked: failed</span><span>${sw('broken')}Never filled: could not run</span><span>${sw('skipped')}Left open: skipped</span>${run.live ? `<span>${sw('running')}Filling now</span><span>${sw('pending')}Not started</span>` : ''}</div>`;
};
