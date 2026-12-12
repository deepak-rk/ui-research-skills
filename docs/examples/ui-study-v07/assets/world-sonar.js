/* world-sonar.js: a scope that answers "which device do I need to worry about first?".
   Distance from the centre is how soon a device is needed: in use at the centre, not needed today at the rim.
   The sweep is the hub asking each host in turn; a device glows when its host has just answered and dims until the next sweep. */
'use strict';
NAV[0][1][0][1] = 'Sonar';
SHAPE_NAME = 'Soundings'; NIGHTS_TITLE = 'The last five runs, side by side';
const sec = () => 360 / HOSTS.length;           /* each host has a sector of the scope; asked for when drawing, so a host can join or leave */
S.sn = { i: 0, deg: sec(), prev: sec() };           /* the sweep rests on the far edge of the sector of the host that answered last */
const SC = 300, BZ = 250, RG = [92, 152, 204, BZ];   /* centre, bezel, and the four rings: in use, within 4 h, later today, not today */
const spt = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [SC + r * Math.cos(a), SC + r * Math.sin(a)]; };
const sxy = (r, deg) => spt(r, deg).map(v => v.toFixed(1)).join(' ');
/* how far out a device sits: by when it is next needed, whatever state it is in. An offline device that is booked at 14:00 belongs near the centre. */
function sonarR(d) { const nb = nextBooking(d), m = nb ? nb.a - NOW : null; return m == null ? RG[2] + (RG[3] - RG[2]) * 0.56 : m <= 240 ? RG[0] + 18 + m / 240 * (RG[1] - RG[0] - 30) : RG[1] + 14 + Math.min(1, (m - 240) / 480) * (RG[2] - RG[1] - 28); }

/* The scope is the size of Observatory's picture (440 px at most) and is drawn for the width it gets: marks and labels are set
   to land near 10 px on screen at any width. Host names run round the bezel, so the layout does not depend on how many hosts there are. */
function scope(empty) {
  const sn = S.sn, n = HOSTS.length, SEC = sec(), k = picK(600, 440), fs = fsU(10.5, k, 12), fb = fsU(11.5, k, 13), z = Math.min(1.9, Math.max(1, 0.96 / k)), grab = Math.max(15, 12.5 / k), edge = Math.min(10, SEC / 8);
  const LB = k < 0.6 ? ['in use', 'in 4 h', 'later', 'not today'] : ['in use', 'within 4 h', 'later today', 'not today'];
  let g = '', top = '', defs = '';
  const taken = [[SC - 6, SC - 6, SC + 6, SC + 6]];   /* boxes a device's code must keep clear of, as [left, top, right, bottom]: the hub, the band names, every blip */
  RG.forEach((r, i) => { const y = SC - r + fs + 4, w = LB[i].length * fs * 0.52; g += `<circle class="${i === 3 ? 'bezel' : 'ring'}" cx="${SC}" cy="${SC}" r="${r}"/>`; top += `<text class="rl" x="${SC}" y="${y.toFixed(1)}" aria-hidden="true">${LB[i]}</text>`;   /* the band names are for the eye; each device's sentence says when it is needed */ taken.push([SC - w / 2, y - fs * 1.05, SC + w / 2, y + fs * 0.3]); });
  if (empty) return `<svg class="sn" style="--fs:${fs.toFixed(1)}px;--fsb:${fb.toFixed(1)}px" viewBox="0 0 600 600" role="img" aria-label="An empty scope: no host has answered yet">${g}<path class="lead" d="M${SC} ${SC}L${sxy(BZ, 48)}"/><circle class="hub" cx="${SC}" cy="${SC}" r="4"/>${top}</svg>`;
  if (n > 1) HOSTS.forEach((_, i) => { g += `<path class="spoke" d="M${SC} ${SC}L${sxy(BZ, i * SEC)}"/>`; });
  g += `<g class="sweep" style="--from:${sn.prev}deg;--to:${sn.deg}deg"><path class="wedge" d="M${SC} ${SC}L${sxy(BZ, -30)}A${BZ} ${BZ} 0 0 1 ${SC} ${SC - BZ}Z"/><path class="lead" d="M${SC} ${SC}V${SC - BZ}"/></g>`;
  const span = Math.min(SEC - 8, 150), rb = 12 * z, rc = RG[0] * 0.56, step = (2 * rb + 6) / rc * 180 / Math.PI, room = Math.max(1, Math.floor((SEC - 2 * edge) / step)), blips = [];
  HOSTS.forEach((h, hi) => {
    const ds = DEVICES.filter(d => d.host === h.id), gone = staleId() === h.id, hot = !gone && hostHot(h), busy = ds.filter(d => d.state === 'inuse'), shown = busy.slice(0, room), more = busy.length - shown.length;
    const age = (sn.i - hi + n) % n, mid = hi * SEC + SEC / 2;
    /* the host's name runs round the bezel; on the lower half the path runs the other way, so the name is never upside down */
    const low = mid > 90 && mid < 270, rl = low ? BZ + 9 + fb * 0.74 : BZ + 9, a0 = mid - span / 2, a1 = mid + span / 2;
    defs += `<path id="snl${hi}" d="${low ? `M${sxy(rl, a1)}A${rl} ${rl} 0 0 0 ${sxy(rl, a0)}` : `M${sxy(rl, a0)}A${rl} ${rl} 0 0 1 ${sxy(rl, a1)}`}"/>`;
    top += `<text class="hl${hot ? ' bad' : gone ? ' warn' : ''}" text-anchor="middle"><textPath href="#snl${hi}" startOffset="50%">${h.name}${hot ? ' · ' + hotLine(h) : gone ? ` · no answer for ${STALE_MIN} min` : ''}</textPath></text>`;
    ds.forEach((d, i) => {
      const q = shown.indexOf(d); if (q < 0 && d.state === 'inuse') return;   /* past what the centre holds: counted below */
      const brg = q >= 0 ? mid + (q - (shown.length - 1) / 2) * step : hi * SEC + edge + (i + 1) * (SEC - 2 * edge) / (ds.length + 1), r = q >= 0 ? rc : sonarR(d), [x, y] = spt(r, brg);
      const rr = (gone ? 7 : d.state === 'inuse' ? 12 : d.state === 'offline' ? 8 : 6.5) * z, tall = !gone && d.state === 'offline' ? Math.max(rr, fs * 0.7) : rr;   /* the question mark is taller than its blip on a small scope */
      blips.push({ d, x, y, r, rr, tall, brg, mid: q >= 0, gone, age, more: q >= 0 && q === shown.length - 1 ? more : 0 }); taken.push([x - rr, y - tall, x + rr, y + tall]); });
  });
  /* Each code goes in the first free place round its blip: under it, over it, then beside it; at the centre, on the far side from the hub first.
     Free means inside the bezel and clear of every blip, band name and code already placed. The devices nearest the centre choose first: they have least room.
     A code with no free place is left out, not drawn over another: the blip keeps its sentence, and its device is in the lists under the picture.
     When a host has more devices in use than the centre holds, the last one drawn carries the count of the rest: "A12 +2". */
  const hit = (p, q) => p[0] < q[2] - 0.5 && q[0] < p[2] - 0.5 && p[1] < q[3] - 0.5 && q[1] < p[3] - 0.5, inside = p => [[p[0], p[1]], [p[2], p[1]], [p[0], p[3]], [p[2], p[3]]].every(c => Math.hypot(c[0] - SC, c[1] - SC) < BZ - 3);
  [...blips].sort((p, q) => p.r - q.r).forEach(b => { b.txt = code(b.d.id) + (b.more ? ' +' + b.more : ''); const w = b.txt.length * fs * 0.62 + 2, at = (cx, ty) => ({ x: cx, y: ty + fs * 1.02, box: [cx - w / 2, ty, cx + w / 2, ty + fs * 1.3] });   /* a line of text is about 1.3 times its size tall */
    const a = b.brg * Math.PI / 180, far = spt(b.r + b.rr + 3 + Math.abs(Math.sin(a)) * w / 2 + Math.abs(Math.cos(a)) * fs * 0.65, b.brg);
    const opts = [at(b.x, b.y + b.tall + 1), at(b.x, b.y - b.tall - 1 - fs * 1.3), at(b.x + b.rr + 3 + w / 2, b.y - fs * 0.65), at(b.x - b.rr - 3 - w / 2, b.y - fs * 0.65)];
    if (b.mid) opts.unshift(at(far[0], far[1] - fs * 0.65));
    b.lab = opts.find(o => inside(o.box) && !taken.some(t => hit(o.box, t))); if (b.lab) taken.push(b.lab.box); });
  blips.forEach(b => { const d = b.d, fx = b.x.toFixed(1), fy = b.y.toFixed(1), bright = [1, 0.84, 0.7][Math.min(2, b.age)], rr = b.rr;
    const say = `${devSay(d)}; ${b.gone ? `its host has not answered for ${STALE_MIN} min` : 'its host answered ' + (b.age === 0 ? 'just now' : b.age === 1 ? 'one sweep ago' : b.age + ' sweeps ago')}${b.more ? `; ${plural(b.more, 'more device')} of this host in use` : ''}`;
    const blip = b.gone ? `<circle class="b-gone" cx="${fx}" cy="${fy}" r="${rr.toFixed(1)}"/>`
      : d.state === 'offline' ? `<circle class="b-off" cx="${fx}" cy="${fy}" r="${rr.toFixed(1)}"/><text class="q" x="${fx}" y="${(b.y + fs * 0.36).toFixed(1)}">?</text>`
        : d.state === 'maintenance' ? `<rect class="b-mnt" x="${(b.x - 6 * z).toFixed(1)}" y="${(b.y - 6 * z).toFixed(1)}" width="${(12 * z).toFixed(1)}" height="${(12 * z).toFixed(1)}"/>`
          : d.state === 'inuse' ? `<circle class="b-halo" cx="${fx}" cy="${fy}" r="${rr.toFixed(1)}" style="opacity:${bright}"/><circle class="b-on" cx="${fx}" cy="${fy}" r="${(7 * z).toFixed(1)}" style="opacity:${bright}"/>`
            : `<circle class="b-on" cx="${fx}" cy="${fy}" r="${rr.toFixed(1)}" style="opacity:${bright}"/>`;
    top += `<a href="#/device/${d.id}" aria-label="${esc(say)}"><title>${esc(say)}</title><circle class="grabc" cx="${fx}" cy="${fy}" r="${grab.toFixed(1)}"/>${blip}${b.lab ? `<text class="bl" x="${b.lab.x.toFixed(1)}" y="${b.lab.y.toFixed(1)}">${b.txt}</text>` : ''}</a>`; });
  return `<svg class="sn" style="--fs:${fs.toFixed(1)}px;--fsb:${fb.toFixed(1)}px" viewBox="0 0 600 600" role="group" aria-label="The scope: a sector for each host; the nearer a device is to the centre, the sooner it is needed"><defs>${defs}</defs>${g}<circle class="hub" cx="${SC}" cy="${SC}" r="4"/>${top}</svg>`;
}
const snKey = inner => `<svg class="sn" viewBox="0 0 20 20">${inner}</svg>`;
const snLegend = () => `<div class="legend" aria-hidden="true"><span>${snKey('<circle class="b-on" cx="10" cy="10" r="6"/>')}Bright: its host has just answered</span><span>${snKey('<circle class="b-on" cx="10" cy="10" r="6" style="opacity:.7"/>')}Dim: waiting for the next sweep</span><span>${snKey('<circle class="b-on" cx="10" cy="10" r="5"/><circle class="b-halo" cx="10" cy="10" r="8.6"/>')}Ringed: in use now</span><span>${snKey('<circle class="b-off" cx="10" cy="10" r="6"/>')}Hollow, with a question mark: offline</span><span>${snKey('<rect class="b-mnt" x="5" y="5" width="10" height="10"/>')}Square: maintenance</span>${staleId() ? `<span>${snKey('<circle class="b-gone" cx="10" cy="10" r="6"/>')}Grey and hollow: no answer from its host</span>` : ''}</div>`;
V.home = { title: 'Sonar', demo: worldDemo, pic: '#heroBox',
  /* the sweep moves on to the next host that answers; it passes a silent host without stopping */
  live() { if (demo() !== 'default' && demo() !== 'stale') return; const sn = S.sn, n = HOSTS.length, SEC = sec(); let step = 1; while (step < n && HOSTS[(sn.i + step) % n].id === staleId()) step++; sn.prev = sn.deg; sn.i = (sn.i + step) % n; sn.deg += SEC * step; if (!$('#heroBox :focus')) part('heroBox', scope()); part('homeRuns', RUNS.map(runLine).join('')); },
  render: () => worldHome({ title: 'Sonar', heroTitle: 'What is needed soonest', heroNote: 'Nearer the centre = needed sooner. The sweep moves each time a host answers.', hero: scope, legend: snLegend, stale: 'hollow and grey, because no echo came back', firstPic: () => scope(true), firstTitle: 'Nothing on the scope', first: 'A device appears as a blip in its host\'s sector as soon as the host answers.' }) };

/* the sign: one echo; two echoes side by side; two echoes on the same spot */
setGlyph(k => k === 'clash' ? '<circle class="e2" cx="17.6" cy="8" r="4.6"/><circle class="e1" cx="12.4" cy="8" r="4.6"/><circle class="ring x" cx="15" cy="8" r="7.2"/>' : k === 'tail' ? '<circle class="e1" cx="9.6" cy="8" r="4.2"/><circle class="e1 t" cx="20.4" cy="8" r="4.2"/><path class="seam t" d="M13.8 8h2.4"/>' : '<circle class="e1" cx="15" cy="8" r="4.2"/><circle class="ring" cx="15" cy="8" r="7.2"/>');

/* a run as soundings: one line dropped per scenario from the surface; deeper is slower */
constel = function (run, sc) { return barsShape(run, sc).replace('class="spectrum"', 'class="spectrum sound"').replace('One bar per scenario, in run order. Taller is slower.', 'One sounding per scenario, in run order. Deeper is slower.')
  .replace('<circle cx="7" cy="1.8" r="1.8" fill="var(--danger)"/><rect x="4" y="5" width="6" height="9" fill="var(--danger)"/></svg>Failed: a dot over the bar', '<rect x="4" y="0" width="6" height="9" fill="var(--danger)"/><circle cx="7" cy="12.2" r="1.8" fill="var(--danger)"/></svg>Failed: a dot under the sounding'); };
