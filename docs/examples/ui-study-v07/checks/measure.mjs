// The measuring that pictures.mjs and labs.mjs share. It runs in the page and returns what is wrong with the drawings on screen:
//   1. a label under 10 px tall on screen (9.8 allowed for rounding);
//   2. two labels of one drawing on top of each other;
//   3. a label cut off by the edge of its drawing;
//   4. a link under 24 x 24 px with another link less than 24 px away.
// Left out of 4, with the reason: the arcs of the dial (thin by nature; the lists under the dial link to the same runs and schedules)
// and the device nodes on the dial's hand (the "On the hand now" chips under the dial are the full-size way to the same pages).
export const measure = () => {
  const fails = []; let texts = 0, links = 0;
  const name = svg => (svg.getAttribute('class') || 'svg').split(' ').slice(0, 2).join('.');
  /* a label that runs round a curve is measured letter by letter; its bounding box would take in the whole arc */
  const rectsOf = t => { if (!t.querySelector('textPath')) { const b = t.getBoundingClientRect(); return [[b.left, b.top, b.right, b.bottom]]; } const m = t.getScreenCTM(), out = []; for (let i = 0; i < t.getNumberOfChars(); i++) { const e = t.getExtentOfChar(i), p = [[e.x, e.y], [e.x + e.width, e.y], [e.x, e.y + e.height], [e.x + e.width, e.y + e.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); out.push([Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]); } return out; };
  for (const svg of document.querySelectorAll('#view svg')) {
    const box = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; if (!box.width || !vb || !vb.width) continue;
    const k = box.width / vb.width, clip = getComputedStyle(svg).overflow !== 'visible';
    const ts = [...svg.querySelectorAll('text')].map(t => ({ t, b: t.getBoundingClientRect(), r: rectsOf(t), s: t.textContent.trim() })).filter(x => x.b.width > 0 && x.s);
    texts += ts.length;
    for (const x of ts) {
      const px = parseFloat(getComputedStyle(x.t).fontSize) * k;
      if (px < 9.8) fails.push(`small text ${px.toFixed(1)}px "${x.s}" in ${name(svg)}`);
      if (clip && x.r.some(r => r[0] < box.left - 1.5 || r[2] > box.right + 1.5 || r[1] < box.top - 1.5 || r[3] > box.bottom + 1.5)) fails.push(`cut off "${x.s}" in ${name(svg)}`);
    }
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { if (ts[i].r.some(a => ts[j].r.some(b => a[0] < b[2] - 0.5 && b[0] < a[2] - 0.5 && a[1] < b[3] - 0.5 && b[1] < a[3] - 0.5))) fails.push(`labels overlap "${ts[i].s}" / "${ts[j].s}" in ${name(svg)}`); }
    const as = [...svg.querySelectorAll('a')].filter(a => !a.querySelector('.arc') && !(svg.classList.contains('dial') && (a.getAttribute('href') || '').startsWith('#/device/'))).map(a => { const hit = a.querySelector('.grabc, .cellh') || a, b = hit.getBoundingClientRect(); return { a, b, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; });
    links += as.length;
    for (const x of as) { if (x.b.width >= 23.9 && x.b.height >= 23.9) continue; const near = Math.min(...as.filter(y => y !== x).map(y => Math.hypot(y.cx - x.cx, y.cy - x.cy)), 999); if (near < 24) fails.push(`small target ${x.b.width.toFixed(0)}x${x.b.height.toFixed(0)}, next one ${near.toFixed(0)}px away: ${(x.a.getAttribute('aria-label') || '').slice(0, 40)} in ${name(svg)}`); }
  }
  return { fails: [...new Set(fails)], texts, links };
};

/* Runs in the page: swap the sample lab for one of another shape. shape = devices on host 1, on host 2, and so on.
   Extra hosts and devices are invented; schedules and runs keep only the devices that still exist. Nothing is saved. */
export const setLab = ([shape, face]) => {
  if (!window.__lab) window.__lab = { hosts: HOSTS.slice(), devs: DEVICES.slice(), runs: RUNS.slice(), sched: SCHEDULES.map(s => s.devs.slice()), all: SCHEDULES.slice() };
  /* in the real shape (REAL, the ideas new in v07) an invented device has a long model name, like the real ones, and "being checked" takes maintenance's place */
  const LONG = ['Android phone 12 Pro Max', 'iOS phone 15 Pro Max', 'Android tablet 11 inch Wi-Fi', 'iOS tablet 11 inch (5th generation)', 'Android phone 14 Ultra 5G', 'iOS phone 13 mini'];
  const L = window.__lab, hosts = [], devs = [];
  shape.forEach((m, hi) => {
    const h = L.hosts[hi] || Object.assign({}, L.hosts[2], { id: 'h' + (hi + 1), name: 'host-' + String(hi + 1).padStart(2, '0'), cpu: 30 + hi * 7 % 40, ram: 40 + hi * 11 % 40 }); hosts.push(h);
    const own = L.devs.filter(d => d.host === h.id).slice(0, m); devs.push(...own);
    for (let i = own.length; i < m; i++) { const k = devs.length, v = (k * 37 + hi * 11) % 100, st = v < 68 ? 'available' : v < 84 ? 'inuse' : v < 92 ? 'offline' : typeof REAL !== 'undefined' && REAL ? 'smoke' : 'maintenance';
      devs.push(mkDev('x' + String(k).padStart(2, '0'), typeof REAL !== 'undefined' && REAL ? `${LONG[k % LONG.length]}, unit ${k}` : 'Device ' + k, k % 3 ? 'Android' : 'iOS', '15', 'Phone 6.1 in', h.id, 'USB', st, st === 'inuse' ? { run: 'r2042' } : st === 'offline' ? { seen: 5000 } : undefined)); } });
  HOSTS.length = 0; HOSTS.push(...hosts); DEVICES.length = 0; DEVICES.push(...devs);
  const ids = new Set(devs.map(d => d.id));
  if (typeof REAL !== 'undefined' && REAL) { SCHEDULES.length = 0; SCHEDULES.push(...L.all.filter(s => ids.has(s.dev))); }   /* a schedule whose one device is gone goes with it */
  else SCHEDULES.forEach((s, i) => { s.devs = L.sched[i].filter(id => ids.has(id)); });
  RUNS.length = 0; RUNS.push(...L.runs.filter(r => ids.has(r.dev)));
  DRING.length = 0; DRING.push(...HOSTS.flatMap(h => DEVICES.filter(d => d.host === h.id)));
  if (S.sn) { S.sn.i = 0; S.sn.deg = S.sn.prev = 360 / HOSTS.length; }
  if (face) { S.dl.face = face; S.dl.day = 0; S.dl.rings = 'devices'; }
  redraw();
  const svg = document.querySelector('#dialBox > svg, #heroBox > svg'), b = svg ? svg.getBoundingClientRect() : document.querySelector('#heroBox').getBoundingClientRect();
  return { n: document.querySelectorAll('#dialBox a[href^="#/device/"], #heroBox a[href^="#/device/"]').length, coded: document.querySelectorAll('#heroBox svg.sn a .bl').length, sn: !!document.querySelector('#heroBox svg.sn'), rings: document.querySelectorAll('#dialBox .ring').length, h: Math.round(b.height), w: Math.round(b.width), over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
};
