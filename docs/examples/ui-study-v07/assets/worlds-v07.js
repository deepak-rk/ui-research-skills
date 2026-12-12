/* worlds-v07.js: what the ideas new in v07 share, on top of worlds-common.js.
   They run on the sample lab in the product's real shape (lab-real.js): long device names, five device states,
   one device per run and per schedule. Each idea still changes only three pictures: its home, its sign, its run shape. */
'use strict';
/* A long name cut in the middle, never losing its last words: "Android phone 12 Pro Max" -> "Android…12 Pro Max".
   Names in one family share their start, so the end is what tells them apart (research 02, "stem and tail"). */
function midCut(s, n) {
  if (s.length <= n) return s;
  /* keep as many whole last words as fit in about 60% of the room (always the last one), then as many whole first words as fit before them */
  const w = s.split(' '); let t = 1;
  if (w.length === 1 || w[w.length - 1].length + 2 > n) return s.slice(0, Math.max(1, n - 1)) + '…';   /* one long word: cut its end */
  while (t < w.length - 1 && w.slice(-(t + 1)).join(' ').length <= n * 0.62) t++;
  const tail = w.slice(-t).join(' ');
  let h = 0; while (h < w.length - t && w.slice(0, h + 1).join(' ').length + tail.length + 1 <= n) h++;
  const head = h ? w.slice(0, h).join(' ') : s.slice(0, Math.max(1, n - tail.length - 1));
  return head + '…' + tail;
}
/* the key under a home picture: small pictures with words, hidden from a screen reader (the picture's own sentences say it) */
const keyRow = (cls, items, tail) => `<div class="legend" aria-hidden="true">${items.map(([inner, w]) => `<span><svg class="${cls}" viewBox="0 0 20 20">${inner}</svg>${w}</span>`).join('')}${tail ? `<span>${tail}</span>` : ''}</div>`;
/* a question mark drawn as a path, for "we do not know now": centred on x, y and sized to a circle of radius r */
const qPath = (x, y, r) => `<path class="q" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 9).toFixed(3)}) translate(-12 -12)" d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9M12 17.2h.01"/>`;
/* what a device is doing, in a few words for an index line */
function devShort(d) {
  if (isStale(d)) return 'last known: ' + ST[d.state][2].toLowerCase();
  const run = runOf(d);
  if (d.state === 'inuse' && run) return run.stage === 'executing' ? `${run.name}, tests ${run.done}/${run.total}` : `${run.name}, ${stageName(run.stage)}`;
  if (d.state === 'available') return 'free ' + freeLine(d).replace(/<[^>]+>/g, '');
  if (d.state === 'offline') return 'offline for ' + ago(d.seen).replace(' ago', '');
  return ST[d.state][2].toLowerCase();
}
