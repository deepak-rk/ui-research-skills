/* world-weather.js: a forecast anyone can read. Sun, cloud and storm for clear, tail risk and clash.
   Each host has its own weather from its load; the day is shown hour by hour, as cloud cover = devices booked. */
'use strict';
NAV[0][1][0][1] = 'Weather station';
SHAPE_NAME = 'Trace'; NIGHTS_TITLE = 'The last five runs, side by side';
const W_SUN = '<circle class="sun" cx="15" cy="8" r="3.4"/><path class="sun" d="M15 1.4v1.8M15 12.8v1.8M8.4 8h1.8M19.8 8h1.8M10.3 3.3l1.3 1.3M18.4 11.4l1.3 1.3M10.3 12.7l1.3 -1.3M18.4 4.6l1.3 -1.3"/>';
const W_CLOUD = cls => `<path class="cloud ${cls}" d="M8.6 12.6a3.1 3.1 0 0 1 .5 -6.1a4.4 4.4 0 0 1 8.2 -1.2a3.7 3.7 0 0 1 3.5 7.3z"/>`;
const W_STORM = '<path class="cloud x" d="M8.6 10.8a3.1 3.1 0 0 1 .5 -6.1a4.4 4.4 0 0 1 8.2 -1.2a3.7 3.7 0 0 1 3.5 7.3z"/><path class="bolt" d="M15.4 9.2l-2.2 3h2.6l-1.6 3.2"/>';
const W_NONE = W_CLOUD('g');                    /* a station with no reading: the outline of a cloud, dashed and grey */
const wglyph = k => k === 'clash' ? W_STORM : k === 'tail' ? W_CLOUD('t') : W_SUN;
const hostSky = h => { const m = Math.max(h.cpu, h.ram, h.disk); return m >= 90 ? 'clash' : m >= 70 ? 'tail' : 'clear'; };
const SKYWORD = { clear: 'Calm', tail: 'Building up', clash: 'Storm' };
const wbig = inner => `<svg class="wbig wg" viewBox="0 0 30 16" aria-hidden="true">${inner}</svg>`;

/* before any host has reported: one station with no reading, and no hours to show */
const skyEmpty = () => `<div class="wsky"><div class="wcell gone">${wbig(W_NONE)}<div class="col tight"><span class="strong">No host has reported yet</span><span class="xs muted">Its weather appears here: calm, building up or storm, from its load. Its devices are listed under it.</span></div></div></div>`;
function sky() {
  const D = S.dl.day, today = D === 0, n = DEVICES.length;
  const hosts = HOSTS.map(h => { const gone = staleId() === h.id, k = hostSky(h), ys = series(h, 'ram', 60), d = ys[59] - ys[49], trend = d > 3 ? 'rising' : d < -3 ? 'falling' : 'steady', ds = DEVICES.filter(x => x.host === h.id);
    return `<div class="wcell ${gone ? 'gone' : k}">${wbig(gone ? W_NONE : wglyph(k))}<div class="col tight"><span class="strong">${h.name}</span>${gone ? `<span class="xs strong">No reading for ${STALE_MIN} min</span><span class="xs muted">Last: CPU ${h.cpu}%, RAM ${h.ram}%</span>` : `<span class="xs${k === 'clash' ? '' : ' muted'}">${SKYWORD[k]}: CPU ${h.cpu}%, RAM ${h.ram}%, ${trend}</span>`}</div><div class="row wrap tight">${ds.map(d => `<a class="wdev${gone ? ' stale' : ''}" href="#/device/${d.id}" aria-label="${esc(devSay(d))}" title="${esc(devSay(d))}"><span class="st ${gone ? '' : ST[d.state][0]}">${I(ST[d.state][1])}</span>${code(d.id)}</a>`).join('')}</div></div>`; }).join('');
  const plans = DRING.map(d => devDay(d, D)), hours = Array.from({ length: 24 }, (_, hr) => { const a = hr * 60, b = a + 60, booked = plans.filter(p => p.clips.some(c => c.a < b && c.b > a)).length, hit = plans.flatMap(p => p.hits).find(x => x.a < b && x.b > a); return { hr, booked, hit, past: today && b <= NOW, now: today && a <= NOW && NOW < b }; });
  const clearHrs = hours.filter(x => !x.past && !x.now && x.booked === 0).length, worst = hours.reduce((m, x) => x.booked > m.booked ? x : m, hours[0]);
  return `<div class="wsky">${hosts}</div>
<div class="col tight"><h3>${today ? 'Today' : DAYS[D]}, hour by hour</h3>
<div class="scroll-x"><ol class="whours" aria-label="${today ? 'Today' : DAYS[D]} by the hour: how many of the ${n} devices are booked">${hours.map(x => `<li class="${x.past ? 'past' : ''}${x.now ? ' now' : ''}${x.hit ? ' ' + x.hit.kind : ''}" title="${pad(x.hr)}:00, ${x.booked} of ${n} devices booked${x.hit ? ', ' + WORD[x.hit.kind].toLowerCase() : ''}"><span class="wtop">${x.hit ? `<svg class="ecl wg" viewBox="0 0 30 16" aria-hidden="true">${wglyph(x.hit.kind)}</svg>` : ''}</span><span class="wbar"><i style="height:${Math.round(x.booked / n * 100)}%"></i></span><span class="num xs">${x.booked || ''}</span><span class="xs muted num">${pad(x.hr)}</span><span class="sr">${x.booked} of ${n} booked${x.hit ? ', ' + WORD[x.hit.kind].toLowerCase() : ''}${x.now ? ', now' : ''}</span></li>`).join('')}</ol></div>
<p class="xs muted">The taller the cloud, the more devices are booked that hour.${today ? ' A hollow cloud is an hour that has passed.' : ''} Busiest: ${pad(worst.hr)}:00, ${worst.booked} of ${n}. ${clearHrs} of the ${today ? 'hours still to come' : '24 hours'} are completely clear.</p></div>`;
}
const wxKey = inner => `<svg class="ecl wg" viewBox="0 0 30 16">${inner}</svg>`;
const wxLegend = () => `<div class="legend" aria-hidden="true"><span>${wxKey(W_SUN)}Clear</span><span>${wxKey(W_CLOUD('t'))}Tail risk: may overlap on a slow day</span><span>${wxKey(W_STORM)}Clash</span>${staleId() ? `<span>${wxKey(W_NONE)}No reading: host not reporting</span>` : ''}</div>`;
V.home = { title: 'Weather station', demo: worldDemo, live: worldLive(sky),
  render: () => worldHome({ title: 'Weather station', heroTitle: 'The sky over the lab', heroNote: 'A host\'s weather is its load. Pick a day below for its hours.', hero: sky, legend: wxLegend, week: weekStripHome, stale: 'greyed under a station with no reading', firstPic: skyEmpty, firstTitle: 'No stations reporting', first: 'A host and its devices appear here as soon as the host reports.' }) };

setGlyph(wglyph);

/* a run as a trace with a storm flag over each scenario that did not pass */
constel = function (run, sc) {
  const n = sc.length; let k = 0;
  return `<div class="flags">${sc.map((s, i) => s.status === 'failed' || s.status === 'broken' ? `<button class="flag ${s.status}${k++ % 2 ? ' up' : ''}" style="left:${((i + 0.5) / n * 100).toFixed(2)}%" data-a="rtOpen" data-v="${s.id}" data-k="flag${s.id}" aria-label="Go to scenario ${s.n + 1}, ${esc(s.name)}: ${ST[s.status][2].toLowerCase()}"><svg class="ecl wg" viewBox="0 0 30 16" aria-hidden="true">${wglyph(s.status === 'failed' ? 'clash' : 'tail')}</svg>${s.n + 1}</button>` : '').join('')}</div>` + barsShape(run, sc);
};
