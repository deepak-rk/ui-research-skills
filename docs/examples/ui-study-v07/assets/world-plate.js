/* world-plate.js: Well plate. A sample plate seen from above: a lettered row per host, a numbered column per slot, a well per device.
   A device keeps its slot, so it keeps a short address (B4) whatever it is doing; the fill of its well says what it is doing.
   Its sign is a tube and a mark; its run shape is a readout, a spike up or down per test. */
'use strict';
NAV[0][1][0][1] = 'Well plate';
SHAPE_NAME = 'Readout'; NIGHTS_TITLE = 'The last five runs, side by side';
const ROWL = i => String.fromCharCode(65 + i);
/* A device's slot is the order it was first registered on its host. The hub would keep it while the device is unplugged. */
const slotOf = d => DEVICES.filter(x => x.host === d.host).indexOf(d) + 1;
const addrOf = d => ROWL(HOSTS.findIndex(h => h.id === d.host)) + slotOf(d);
const slotsOf = h => Math.max(h.max || 0, DEVICES.filter(d => d.host === h.id).length);
const wellState = d => isStale(d) ? 'gone' : d.state === 'available' ? 'free' : d.state === 'inuse' ? 'busy' : d.state === 'offline' ? 'off' : 'smoke';
const WELLWORD = { free: 'Free', smoke: 'Being checked', busy: 'In use', off: 'Offline', gone: 'Unreachable: host not reporting, last known', none: 'Empty slot' };

/* one well: free is an empty ring in the accent, being checked has a ring inside, in use is filled, offline is crossed,
   unreachable is dashed with a question mark, and a slot with nothing in it is a faint dotted circle */
function wellG(st, x, y, r) {
  const c = (cls, rr) => `<circle class="w ${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}"/>`, q = r * 0.46, f = v => v.toFixed(1);
  return st === 'free' ? c('w-free', r)
    : st === 'smoke' ? c('w-smoke', r) + c('w-in', r * 0.46)
      : st === 'busy' ? c('w-busy', r)
        : st === 'off' ? c('w-off', r) + `<path class="w-x" d="M${f(x - q)} ${f(y - q)}l${f(2 * q)} ${f(2 * q)}M${f(x + q)} ${f(y - q)}l${f(-2 * q)} ${f(2 * q)}"/>`
          : st === 'gone' ? c('w-gone', r) + qPath(x, y, r * 0.78)
            : c('w-none', r * 0.8);
}

/* The plate, drawn for the width of its box. With room, each row carries its host's name; on a phone only the letter,
   and the names go in a line under the plate. A host with more slots than fit across goes on to a second row with the same letter. */
function plate(empty) {
  const k = picK(440, 440), fs = fsU(10.5, k, 10.5), fsb = fsU(24, k, 22), wide = picW() >= 400 && !empty, sh = staleId();
  const hosts = empty ? [0, 1, 2].map(i => ({ id: 'e' + i, name: '', max: 4 })) : HOSTS;
  const maxName = Math.max(10, Math.floor((440 * 0.42 - fs * 3) / (fs * 0.6)));
  const mL = wide ? Math.min(440 * 0.42, Math.max(fs * 5, ...hosts.map(h => (Math.min(h.name.length, maxName) + 2.6) * fs * 0.6))) : fs * 3.4;
  const pad = fs * 0.9, b1 = fs * 0.4 + fsb * 0.95, b2 = b1 + fsb * 0.32 + fs * 1.15, hH = wide ? fs * 3 : b2 + fs * 0.5;
  const C = Math.max(1, ...hosts.map(h => empty ? 4 : slotsOf(h))), room = 440 - mL - pad;
  const cols = Math.max(1, Math.min(C, Math.floor(room / (28 / k)))), p = Math.min(58, room / cols), r = Math.min(p * 0.36, 19);
  const rows = []; hosts.forEach((h, hi) => { const n = empty ? 4 : slotsOf(h); for (let part = 0; part * cols < n; part++) rows.push({ h, hi, part, from: part * cols, n: Math.min(cols, n - part * cols) }); });
  const W = mL + cols * p + pad, H = hH + rows.length * p + pad, ch = fs * 1.5, rr = fs * 0.9, x0 = 0.75, y0 = 0.75, x1 = W - 0.75, y1 = H - 0.75, f = v => v.toFixed(1);
  let g = `<path class="pframe" d="M${f(x0 + ch)} ${y0}H${f(x1 - rr)}Q${f(x1)} ${y0} ${f(x1)} ${f(y0 + rr)}V${f(y1 - rr)}Q${f(x1)} ${f(y1)} ${f(x1 - rr)} ${f(y1)}H${f(x0 + rr)}Q${x0} ${f(y1)} ${x0} ${f(y1 - rr)}V${f(y0 + ch)}Z"/>`;
  for (let c = 0; c < cols; c++) g += `<text class="cn" x="${f(mL + (c + 0.5) * p)}" y="${f(hH - fs * 0.6)}" text-anchor="middle">${c + 1}</text>`;
  /* the corner where the letters meet the numbers holds the number of free devices */
  const nf = empty ? 0 : freeCount();
  g += wide ? `<text class="pbig" x="${f(fs * 0.9)}" y="${f(hH - fs * 0.55)}">${nf}</text><text class="pbigl" x="${f(fs * 0.9 + String(nf).length * fsb * 0.62 + fs * 0.35)}" y="${f(hH - fs * 0.55)}">free</text>`
    : `<text class="pbig" x="${f(fs * 0.6)}" y="${f(b1)}">${nf}</text><text class="pbigl" x="${f(fs * 0.6)}" y="${f(b2)}">free</text>`;
  rows.forEach((row, ri) => {
    const { h, hi, part, from, n } = row, top = hH + ri * p, cy = top + p / 2, gone = sh === h.id, hot = !empty && hostHot(h);
    if (gone && part === 0) { const span = rows.filter(x => x.h === h).length; g += `<rect class="band gone" x="${f(mL - p * 0.08)}" y="${f(top + 2)}" width="${f(cols * p + p * 0.16)}" height="${f(span * p - 4)}" rx="${f(p * 0.3)}"/>`; }
    const note = !wide || empty ? '' : part ? `slots ${from + 1}–${from + n}` : gone ? `not reporting, ${STALE_MIN} min` : hot ? `${hostPeak(h)[1]} ${hostPeak(h)[0]}%` : '';
    const ly = note ? cy - fs * 0.25 : cy + fs * 0.36;
    g += `<text class="rl" x="${f(fs * 0.8)}" y="${f(ly)}">${ROWL(hi)}</text>`;
    if (wide && !part) g += `<text class="rn" x="${f(fs * 2.1)}" y="${f(ly)}">${esc(midCut(h.name, maxName))}</text>`;
    if (note) g += `<text class="${gone || part ? 'rs' : 'hot'}" x="${f(fs * 2.1)}" y="${f(cy + fs * 0.98)}">${note}</text>`;
    for (let s = 0; s < n; s++) {
      const x = mL + (s + 0.5) * p, slot = from + s + 1, d = empty ? null : DEVICES.filter(z => z.host === h.id)[slot - 1];
      if (!d) { g += wellG('none', x, cy, r); continue; }
      const say = `${addrOf(d)}: ${devSay(d)}`;
      g += `<a href="#/device/${d.id}" aria-label="${esc(say)}"><title>${esc(say)}</title><circle class="halo" cx="${f(x)}" cy="${f(cy)}" r="${f(Math.min(p * 0.48, r + 6 / k))}"/>${wellG(wellState(d), x, cy, r)}</a>`;
    }
  });
  const say = empty ? 'An empty well plate: no host has reported a device yet' : `Well plate: a row per host, a well per device at its slot. ${nf} of ${DEVICES.length} devices free${sh ? `; ${host(sh).name} is not reporting` : ''}`;
  return `<svg class="plate" style="--fs:${f(fs)}px;--fsb:${f(fsb)}px;width:${Math.round(W * k)}px" viewBox="0 0 ${f(W)} ${f(H)}" role="group" aria-label="${say}">${g}</svg>`;
}
/* on a phone the rows carry only their letters; this line names them */
const plateKey = () => `<p class="xs muted pkey">${HOSTS.map((h, i) => `<span><span class="strong">${ROWL(i)}</span> ${esc(h.name)}${hostHot(h) ? `, <span class="hotw">${hostPeak(h)[1]} ${hostPeak(h)[0]}%</span>` : ''}${staleId() === h.id ? `, not reporting for ${STALE_MIN} min` : ''}</span>`).join(' · ')}</p>`;
/* the index under the plate: every well by its address, with its full name. It is also the full-size way to each device. */
const plateIndex = () => `<div class="col tight"><h3>Index</h3><ul class="pindex">${HOSTS.flatMap(h => DEVICES.filter(d => d.host === h.id)).map(d => { const s = wellState(d); return `<li><a class="pchip${s === 'gone' ? ' gone' : ''}" href="#/device/${d.id}"><span class="pa">${addrOf(d)}</span><svg class="plate pk" viewBox="0 0 20 20" aria-hidden="true">${wellG(s, 10, 10, 7.2)}</svg><span class="col"><span class="pname">${esc(d.name)}</span><span class="xs muted">${esc(devShort(d))}</span></span></a></li>`; }).join('')}</ul></div>`;
const plateHero = () => plate(false) + (picW() >= 400 ? '' : plateKey()) + plateIndex();
const plateLegend = () => keyRow('plate pk', ['free', 'smoke', 'busy', 'off', ...(staleId() ? ['gone'] : []), 'none'].map(s => [wellG(s, 10, 10, 7.2), WELLWORD[s]]), 'A row is a host, a column a slot. The number in the corner is free now.');
const plateFirst = () => plate(true);

V.home = { title: 'Well plate', demo: worldDemo, live: worldLive(plateHero), pic: '#heroBox',
  render: () => worldHome({ title: 'Well plate', heroTitle: 'The plate', heroNote: 'A row per host, a well per device at its slot', hero: plateHero, legend: plateLegend, stale: 'drawn as dashed wells with a question mark', firstPic: plateFirst, firstTitle: 'The plate is empty', first: 'Each device appears in its host\'s row, at its slot, as soon as the host reports it.' }) };

/* the sign: the earlier run is the liquid in a tube, and the mark across the tube is when the later run starts.
   Clear: the liquid stops below the mark. Tail risk: a hollow cap (a slow day) reaches over it. Clash: the liquid is over it. */
setGlyph(k => `<rect class="pt" x="9.6" y="1" width="10.8" height="14" rx="5.4"/>${k === 'clash' ? '<rect class="pl x" x="11.6" y="2.9" width="6.8" height="10.2" rx="3.4"/>' : k === 'tail' ? '<rect class="pl" x="11.6" y="8.4" width="6.8" height="4.7" rx="3.4"/><rect class="pf" x="11.6" y="3" width="6.8" height="6.9" rx="3.4"/>' : '<rect class="pl c" x="11.6" y="9.3" width="6.8" height="3.8" rx="3.4"/>'}<path class="pm" d="M5 6.3H25"/>`);

/* the run as a readout: a line per feature, a spike per test in run order. Up passed, down did not; taller took longer. */
constel = function (run, sc) {
  const max = Math.max(...sc.map(s => s.secs)), feats = [...new Set(sc.map(s => s.feature))], h = s => (0.3 + 0.7 * s.secs / max).toFixed(2);
  const key = (inner, w) => `<span><svg viewBox="0 0 14 14" aria-hidden="true">${inner}</svg>${w}</span>`;
  return `<div class="readouts" role="group" aria-label="Scenarios as a readout: a line per feature, in run order. A spike up passed, a spike down did not; a taller spike took longer.">${feats.map(f => { const g = sc.filter(s => s.feature === f);
    return `<div class="rdo">${conHead(f, g)}<div class="rline">${g.map(s => `<button class="rk ${s.status}" ${markAttrs(s)} style="--h:${h(s)}"><i class="sp" aria-hidden="true"></i>${s.status === 'failed' || s.status === 'broken' ? `<span class="rnum num" aria-hidden="true">${s.n + 1}</span>` : ''}</button>`).join('')}</div></div>`; }).join('')}</div>
<div class="legend">${key('<path d="M2 12H12" stroke="var(--muted)"/><path d="M7 1L10 12H4z" fill="var(--mark-passed)"/>', 'Passed: a spike up; taller took longer')}${key('<path d="M2 2H12" stroke="var(--muted)"/><path d="M4 2H10L7 13z" fill="var(--danger)"/>', 'Failed: a spike down, with its number')}${key('<path d="M1 7H13" stroke="var(--muted)"/><rect x="4.2" y="4.2" width="5.6" height="5.6" transform="rotate(45 7 7)" fill="var(--raised)" stroke="var(--warning)" stroke-width="1.5"/>', 'Could not run: a diamond on the line')}${key('<path d="M1 7H13" stroke="var(--muted)" stroke-dasharray="2 2"/>', 'Skipped: a gap in the line')}${run.live ? key('<path d="M1 7H13" stroke="var(--muted)"/><circle cx="7" cy="7" r="4" fill="var(--raised)" stroke="var(--accent)" stroke-width="2"/>', 'Running now') + key('<path d="M1 7H13" stroke="var(--muted)"/><path d="M7 4V10" stroke="var(--muted)"/>', 'Not started') : ''}</div>`;
};
