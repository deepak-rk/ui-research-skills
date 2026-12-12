/* world-abacus.js: Abacus. A counting frame: a rod per host, a bead per device. Where a bead sits on its rod is what the device is doing:
   free beads rest on the left in fives, a bead being checked stands in the open middle with a ring, busy beads are pushed to the right,
   and an offline bead hangs below its rod. Every rod starts at the same left edge, so the free runs compare by length.
   Its sign is two beads on a short rod; its run shape is a rod per feature, passed tests slid left in fives. */
'use strict';
NAV[0][1][0][1] = 'Abacus';
SHAPE_NAME = 'Bead rods'; NIGHTS_TITLE = 'The last five runs, side by side';
/* the part of the rod a device belongs on (by its state, last known if its host is silent), and how its bead is drawn */
const zoneOf = d => d.state === 'available' ? 'free' : d.state === 'inuse' ? 'busy' : d.state === 'offline' ? 'off' : 'smoke';
const beadState = d => isStale(d) ? 'gone' : zoneOf(d);
const BEADWORD = { free: 'Free', smoke: 'Being checked', busy: 'In use', off: 'Offline', gone: 'Unreachable: host not reporting, last known' };
const ZONEWORD = { free: 'free', smoke: 'being checked', busy: 'in use', off: 'offline' };

/* one bead, a lens threaded on its rod. Free: a ring in the accent. Being checked: a ring with a ring inside. In use: filled.
   Offline: crossed. Unreachable: grey, dashed, with a question mark. */
function beadG(st, x, y, rx, ry) {
  const f = v => v.toFixed(1), e = (cls, a, b) => `<ellipse class="abb ${cls}" cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}"/>`, q = ry * 0.62;
  return st === 'free' ? e('free', rx, ry)
    : st === 'smoke' ? e('smoke', rx, ry) + e('abin', rx * 0.42, ry * 0.42)
      : st === 'busy' ? e('busy', rx, ry)
        : st === 'off' ? e('off', rx, ry) + `<path class="abx" d="M${f(x - q)} ${f(y - q)}l${f(2 * q)} ${f(2 * q)}M${f(x + q)} ${f(y - q)}l${f(-2 * q)} ${f(2 * q)}"/>`
          : e('gone', rx, ry) + qPath(x, y, ry * 0.95);
}
/* five beads of one kind as one larger bead marked 5, as on a real abacus. It is not a link: its words name the five devices. */
function fiveG(st, x, y, rx, ry, fs) {
  const f = v => v.toFixed(1);
  return `<ellipse class="abb ${st} ab5" cx="${f(x)}" cy="${f(y)}" rx="${f(rx * 1.22)}" ry="${f(ry * 1.22)}"/><text class="abd${st === 'busy' ? ' on' : ''}" x="${f(x)}" y="${f(y + fs * 0.36)}" text-anchor="middle">5</text>`;
}

/* The frame, drawn for the width of its box. The pitch of the beads is 28 px on screen (24 at the least). When a rod has more beads
   than it can hold apart, five beads of the kind with most beads become one bead marked 5, until the rod has room. */
function abFrame(empty) {
  const k = picK(440, 440), fs = fsU(10.5, k, 10.5), fsb = fsU(22, k, 20), sh = staleId(), f = v => v.toFixed(1);
  const W = 440, fx = fs * 0.4, xa = fs * 1.3, xb = W - fs * 1.3, L = xb - xa;
  const hosts = empty ? [0, 1, 2].map(i => ({ id: 'e' + i, name: '' })) : HOSTS;
  let p = 28 / k; const rx = () => p * 0.43, ry = () => p * 0.3, g5 = () => p * 0.2, gz = () => p * 0.6;
  /* each host: its devices by zone, and how many fives each zone needs to fit */
  const rods = hosts.map(h => { const z = { free: [], smoke: [], busy: [], off: [] }; if (!empty) DEVICES.filter(d => d.host === h.id).forEach(d => z[zoneOf(d)].push(d)); return { h, z, fives: { free: 0, smoke: 0, busy: 0, off: 0 } }; });
  const singles = (r, key) => r.z[key].length - r.fives[key] * 5;
  const span = (r, key) => { const s = singles(r, key), n5 = r.fives[key]; return n5 * (p + g5()) + s * p + Math.floor(Math.max(0, s - 1) / 5) * g5(); };
  const need = r => span(r, 'free') + span(r, 'smoke') + span(r, 'busy') + (r.z.smoke.length ? 2 : 1) * gz();
  const fit = r => { while (need(r) > L) { const key = ['free', 'busy', 'smoke'].filter(x => singles(r, x) >= 5).sort((a, b) => singles(r, b) - singles(r, a))[0]; if (!key) return false; r.fives[key]++; } while (span(r, 'off') > L && singles(r, 'off') >= 5) r.fives.off++; return true; };
  /* the comfortable pitch first; if a rod still cannot hold its beads, the pitch closes up to 24 px before anything else gives */
  rods.forEach(r => { Object.keys(r.fives).forEach(x => { r.fives[x] = 0; }); });
  if (!rods.every(fit)) { p = 24 / k; rods.forEach(r => { Object.keys(r.fives).forEach(x => { r.fives[x] = 0; }); fit(r); }); }
  const hb = fs * 0.4 + fsb * 0.9, hH = hb + fsb * 0.3 + fs * 0.6, nf = empty ? 0 : freeCount();
  let y = hH + fs * 0.5, g = '';
  const out = rods.map(r => {
    const { h, z } = r, gone = sh === h.id, hot = !empty && hostHot(h), top = y, ly = top + fs * 1.05, yr = empty ? top + p * 0.7 : top + fs * 1.45 + p * 0.5, hang = z.off.length > 0, yh = yr + p * 0.85;
    y = empty ? yr + p * 0.7 : yr + (hang ? p * 1.15 : p * 0.5) + fs * 0.55;   /* an empty frame has no labels: its rods are spaced evenly */
    /* the label above the rod: the host's name, and what a person should know about the host */
    const note = gone ? `not reporting, ${STALE_MIN} min` : hot ? `${hostPeak(h)[1]} ${hostPeak(h)[0]}%` : '';
    const room = Math.max(8, Math.floor((L - (note.length + 3) * fs * 0.6) / (fs * 0.6)));
    let s = empty ? '' : `<text class="abrl" x="${f(xa)}" y="${f(ly)}">${esc(midCut(h.name, room))}${note ? `<tspan class="${gone ? 'abnote' : 'abhot'}"> · ${note}</tspan>` : ''}</text>`;
    s += `<path class="abrod${gone ? ' gone' : ''}" d="M${f(fx)} ${f(yr)}H${f(W - fx)}"/>`;
    /* lay out one zone's beads from a starting point: dir 1 runs left to right, -1 right to left. Singles in fives, with a gap after each five. */
    const lay = (key, start, dir, yy) => { const items = []; for (let i = 0; i < r.fives[key]; i++) items.push({ five: z[key].slice(i * 5, i * 5 + 5) }); z[key].slice(r.fives[key] * 5).forEach(d => items.push({ d }));
      let cur = start, singlesSeen = 0;
      return items.map(it => { const x = cur + dir * p / 2; cur += dir * p; if (it.five) cur += dir * g5(); else if (++singlesSeen % 5 === 0) cur += dir * g5(); return Object.assign(it, { x, y: yy, key }); }); };
    const free = lay('free', xa, 1, yr), busy = lay('busy', xb, -1, yr), off = lay('off', xb, -1, yh);
    const fEnd = xa + span(r, 'free'), bStart = xb - span(r, 'busy'), sW = span(r, 'smoke'), smoke = lay('smoke', (fEnd + bStart) / 2 - sW / 2, 1, yr);
    off.forEach(it => { s += `<path class="abthread" d="M${f(it.x)} ${f(yr)}V${f(yh - ry() * (it.five ? 1.22 : 1))}"/>`; });
    [...free, ...smoke, ...busy, ...off].forEach(it => {
      if (it.five) { const st = gone ? 'gone' : it.key, names = it.five.map(d => d.name).join(', '), say = `Five ${gone ? 'last known ' : ''}${ZONEWORD[it.key]} devices on ${h.name}: ${names}`;
        s += `<g class="ab5g" role="img" aria-label="${esc(say)}"><title>${esc(say)}</title>${fiveG(st, it.x, it.y, rx(), ry(), fs)}</g>`; return; }
      const d = it.d, say = devSay(d);
      s += `<a href="#/device/${d.id}" aria-label="${esc(say)}"><title>${esc(say)}</title><ellipse class="abhalo" cx="${f(it.x)}" cy="${f(it.y)}" rx="${f(p * 0.5)}" ry="${f(Math.max(ry() + 5 / k, 12 / k))}"/>${beadG(beadState(d), it.x, it.y, rx(), ry())}</a>`;
    });
    return `<g class="abh" data-h="${h.id}">${s}</g>`;
  }).join('');
  const H = y + fs * 0.2;
  g += `<rect class="abframe" x="${f(fx)}" y="${f(hH)}" width="${f(W - 2 * fx)}" height="${f(H - hH - 1)}" rx="${f(fs * 0.8)}"/>`;
  g += `<text class="abnum" x="${f(xa)}" y="${f(hb)}">${nf}</text><text class="abcap" x="${f(xa + String(nf).length * fsb * 0.62 + fs * 0.35)}" y="${f(hb)}">free</text><text class="abcap" x="${f(xb)}" y="${f(hb)}" text-anchor="end">in use</text>`;
  const say = empty ? 'An empty counting frame: no host has reported a device yet' : `Abacus: a rod per host, a bead per device. Free beads rest on the left, busy ones are pushed right. ${nf} of ${DEVICES.length} devices free${sh ? `; ${host(sh).name} is not reporting, its beads are last known` : ''}`;
  return `<svg class="abacus abs" style="--fs:${f(fs)}px;--fsb:${f(fsb)}px;width:${Math.round(W * k)}px" viewBox="0 0 ${W} ${f(H)}" role="group" aria-label="${say}">${g}${out}</svg>`;
}
/* the rods in words: each host's devices under their state, as full-size links. It is also the way to a device inside a bead marked 5. */
function abWords() {
  const sh = staleId(), chip = (d, gone) => `<a class="abchip${gone ? ' gone' : ''}" href="#/device/${d.id}"><svg class="abk abs" viewBox="0 0 20 14" aria-hidden="true">${beadG(gone ? 'gone' : zoneOf(d), 10, 7, 8.4, 5.8)}</svg><span><span class="abcn">${esc(d.name)}</span> <span class="xs muted">${esc(devShort(d).replace(/^free /, ''))}</span></span></a>`;
  const grp = (label, ds, gone) => ds.length ? `<li><span class="xs muted abgl">${label}</span><span class="abchips">${ds.map(d => chip(d, gone)).join('')}</span></li>` : '';
  return `<div class="col tight"><h3>The rods in words</h3><ul class="abwords">${HOSTS.map(h => { const ds = DEVICES.filter(d => d.host === h.id), gone = sh === h.id, free = gone ? 0 : ds.filter(d => d.state === 'available').length;
    return `<li><div class="row wrap tight"><span class="strong">${esc(h.name)}</span><span class="xs muted">${gone ? `not reporting for ${STALE_MIN} min; last known` : `${free} of ${ds.length} free`}</span></div><ul class="abgroups">${gone ? grp('Last known', ds, true) : ['free', 'smoke', 'busy', 'off'].map(key => grp(BEADWORD[key], ds.filter(d => zoneOf(d) === key))).join('')}</ul></li>`; }).join('')}</ul></div>`;
}
const abHero = () => abFrame(false) + abWords();
const abKey = () => `<div class="legend" aria-hidden="true">${['free', 'smoke', 'busy', 'off', ...(staleId() ? ['gone'] : [])].map(s => `<span><svg class="abk abs" viewBox="0 0 20 14">${s === 'off' ? '' : '<path class="abrod" d="M0 7H20"/>'}${beadG(s, 10, 7, 8.4, 5.8)}</svg>${BEADWORD[s]}${s === 'off' ? ': hangs below its rod' : ''}</span>`).join('')}<span><svg class="abk abs ab5k" viewBox="0 0 26 18"><path class="abrod" d="M0 9H26"/><ellipse class="abb free ab5" cx="13" cy="9" rx="11" ry="8"/><text class="abd" x="13" y="13.2" text-anchor="middle">5</text></svg>Five of one kind</span><span>Free beads rest left, in fives; busy ones are pushed right. Every rod starts at the same edge.</span></div>`;

V.home = { title: 'Abacus', demo: worldDemo, live: worldLive(abHero), pic: '#heroBox',
  render: () => worldHome({ title: 'Abacus', heroTitle: 'The frame', heroNote: 'A rod per host, a bead per device', hero: abHero, legend: abKey, stale: 'drawn as hollow grey beads with a question mark', firstPic: () => abFrame(true), firstTitle: 'The frame is empty', first: 'Each device appears as a bead on its host\'s rod as soon as the host reports it.' }) };

/* the sign: two beads on a short rod. Clear: a gap between them. Tail risk: they touch. Clash: no room, and the second bead is knocked off the rod. */
setGlyph(k => `<path class="abs-r" d="M1.5 10H28.5"/>${k === 'clash' ? '<ellipse class="abs-a" cx="12.4" cy="10" rx="4.8" ry="3.5"/><ellipse class="abs-b x" cx="17.4" cy="4.4" rx="4.8" ry="3.5"/>' : k === 'tail' ? '<ellipse class="abs-a" cx="10.2" cy="10" rx="4.8" ry="3.5"/><ellipse class="abs-b t" cx="19.8" cy="10" rx="4.8" ry="3.5"/>' : '<ellipse class="abs-a" cx="6.8" cy="10" rx="4.8" ry="3.5"/><ellipse class="abs-b" cx="23.2" cy="10" rx="4.8" ry="3.5"/>'}`);

/* the run as bead rods: a rod per feature. Passed tests slide left in fives; failed tests and tests that could not run are pushed right,
   each with its number; skipped tests hang below the rod. A live run's running test stands in the middle, ringed, with the tests not started yet. */
constel = function (run, sc) {
  const feats = [...new Set(sc.map(s => s.feature))];
  const bead = (s, gap) => `<button class="abt ${s.status}${gap ? ' g5' : ''}" ${markAttrs(s)}><i class="abtb" aria-hidden="true"></i>${s.status === 'failed' || s.status === 'broken' ? `<span class="abtn num" aria-hidden="true">${s.n + 1}</span>` : ''}</button>`;
  const key = (inner, w) => `<span><svg viewBox="0 0 16 14" aria-hidden="true">${inner}</svg>${w}</span>`;
  return `<div class="abrun" role="group" aria-label="Scenarios as bead rods: a rod per feature. Passed tests slide left in fives; failed tests and tests that could not run are pushed right, each with its number; skipped tests hang below the rod.">${feats.map(f => {
    const g = sc.filter(s => s.feature === f), left = g.filter(s => s.status === 'passed'), mid = g.filter(s => s.status === 'running' || s.status === 'pending'), right = g.filter(s => s.status === 'failed' || s.status === 'broken'), hang = g.filter(s => s.status === 'skipped');
    return `<div class="abf">${conHead(f, g)}<div class="abline"><span class="abgrp">${left.map((s, i) => bead(s, i % 5 === 4 && i < left.length - 1)).join('')}</span><span class="abgrp">${mid.map(s => bead(s)).join('')}</span><span class="abgrp">${right.map(s => bead(s)).join('')}</span></div>${hang.length ? `<div class="abhang">${hang.map(s => bead(s)).join('')}</div>` : ''}</div>`; }).join('')}</div>
<div class="legend">${key('<path d="M0 8H16" stroke="var(--muted)"/><ellipse cx="8" cy="8" rx="6.5" ry="4.5" fill="var(--mark-passed)"/>', 'Passed: slid left, in fives')}${key('<path d="M0 8H16" stroke="var(--muted)"/><ellipse cx="8" cy="8" rx="6.5" ry="4.5" fill="var(--danger)"/>', 'Failed: pushed right, with its number')}${key('<path d="M0 8H16" stroke="var(--muted)"/><rect x="4.5" y="4.5" width="7" height="7" transform="rotate(45 8 8)" fill="var(--raised)" stroke="var(--warning)" stroke-width="1.5"/>', 'Could not run: pushed right, with its number')}${key('<path d="M8 0V3.5" stroke="var(--muted)"/><ellipse cx="8" cy="8" rx="6" ry="4" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="2 2"/>', 'Skipped: hangs below the rod')}${run.live ? key('<path d="M0 8H16" stroke="var(--muted)"/><ellipse cx="8" cy="8" rx="6" ry="4.2" fill="var(--raised)" stroke="var(--accent)" stroke-width="2"/>', 'Running now') + key('<path d="M0 8H16" stroke="var(--muted)"/><ellipse cx="8" cy="8" rx="6" ry="4.2" fill="var(--raised)" stroke="var(--muted)" stroke-width="1"/>', 'Not started') : ''}</div>`;
};
