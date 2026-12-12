/* worlds-common.js: what the four further ideas (Greenhouse, Hive, Sonar, Weather station) share.
   An idea supplies three pictures: its home, its sign for clear / tail risk / clash, and its shape for a run.
   Words, states, rules and every other screen are the same in all of them. */
'use strict';
const worldDemo = [['stale', 'One agent stale'], ['first', 'First run (no devices yet)'], ['loading', 'Loading'], ['error', 'Hub not answering']];
const code = id => id.toUpperCase();
const isStale = d => staleId() === d.host;
/* one short line for what a device is doing, and one full sentence for a screen reader.
   A device on a host that has gone quiet says "last known": the picture must not claim to know what it is doing now. */
function devLine(d) { const run = runOf(d), nb = nextBooking(d); return isStale(d) ? 'last known' : d.state === 'inuse' && run ? (run.stage === 'executing' ? `${run.done}/${run.total}` : STAGE_SHORT[run.stage] || run.stage) : d.state === 'available' ? (nb ? 'until ' + hm(nb.a) : 'all day') : d.state === 'offline' ? 'offline' : d.state === 'smoke' ? 'being checked' : 'maintenance'; }
function devSay(d) { const run = runOf(d); return `${d.name}, ${isStale(d) ? 'last known: ' : ''}${ST[d.state][2].toLowerCase()}${run ? `, ${run.name} ${run.stage === 'executing' ? run.done + ' of ' + run.total : stageName(run.stage)}` : d.state === 'available' ? ', free ' + freeLine(d) : d.state === 'offline' ? ', last seen ' + ago(d.seen) : ''}, on ${host(d.host).name}`; }
/* a host's load in a few words; a hot host names its worst figure, a silent one says for how long */
const hotLine = h => hostPeak(h)[1] + ' ' + hostPeak(h)[0] + '%';
const loadLine = h => `CPU ${h.cpu}% · RAM ${h.ram}%`;
const goneLine = () => `not reporting for ${STALE_MIN} min`;

/* the week ahead in the idea's own sign; a day with a problem links to the assistant that can fix it */
function wWeek() {
  return `<ol class="wweek" aria-label="The week ahead">${weekAhead().map(w => { const h = w.hits.find(x => x.kind === 'clash') || w.hits[0], inner = `<span class="xs">${w.D === 0 ? 'Today' : DAYS[w.D]}</span>${ecl(w.state)}<span class="xs strong">${WORD[w.state]}</span>${h ? `<span class="xs num when">${hm(h.a)}</span>` : ''}`;
    return `<li class="${w.state}">${h ? `<a href="#/assistant/${h.sid}" aria-label="${DAYS[w.D]}: ${WORD[w.state].toLowerCase()} at ${hm(h.a)} on ${dev(h.dev).name}. Open the scheduling assistant">${inner}</a>` : `<span>${inner}</span>`}</li>`; }).join('')}</ol>`;
}
/* o: title, heroTitle, heroNote, hero() = the picture, legend() = its key, firstPic() = the picture with nothing in it,
   firstTitle and first = the words of the first-run state, stale = how this idea draws a silent host's devices, week() = its own week strip */
function worldHome(o) {
  const head = `<div class="head"><div><h1>${o.title}</h1><p class="sub">Thursday 3 December, ${hm(NOW)} UTC</p></div><div class="acts"><a class="btn" href="#/schedules">${I('calendar')}Schedules</a><a class="btn primary" href="#/runner">${I('play')}New run</a></div></div>`;
  const emptyBlock = `<div class="empty">${I('orbit')}<h2>${o.firstTitle}</h2><p>${o.first} Start the agent on a machine that has a phone or an emulator attached.</p><pre class="code">npx mobile-hub-agent --hub http://localhost:4000</pre><div class="row wrap"><button class="btn primary" data-a="copy" data-v="npx mobile-hub-agent --hub http://localhost:4000" data-what="Command">${I('copy')}Copy the command</button><a class="btn" href="#/fleet">How hosts connect</a></div></div>`;
  /* every idea draws its own empty picture beside the next step */
  if (demo() === 'first') return head + `<div class="hero"><section class="panel dialp" aria-label="${o.heroTitle}: nothing yet"><div id="heroBox">${o.firstPic()}</div></section>${emptyBlock}</div>`;
  if (demo() === 'loading') return head + `<div class="hero">${skelRows(10)}<div class="col">${skelRows(3)}${skelRows(5)}</div></div>`;
  return head + (demo() === 'error' ? stateErr('the fleet') : '') + staleCallout(o.stale) + `
<div class="hero"><section class="panel dialp" aria-labelledby="heroH"><div class="ph"><h2 id="heroH">${o.heroTitle}</h2><span class="note">${o.heroNote}</span></div><div id="heroBox">${o.hero()}</div>${o.legend()}
  <div class="col tight"><h3>The week ahead</h3>${o.week ? o.week() : wWeek()}</div></section>
  <div class="col loose">${homeLit()}${homeAtt()}</div></div>
${homeLists()}`;
}
const worldLive = hero => () => { if (demo() !== 'default' && demo() !== 'stale') return; if (!$('#heroBox :focus')) part('heroBox', hero()); part('homeRuns', RUNS.map(runLine).join('')); };

/* an idea's sign for the three schedule states: small (beside the word) and large (on the verdict banner) */
function setGlyph(inner) {
  const baseSmall = ecl, baseBig = eclBig;
  ecl = k => k === 'clear' || k === 'tail' || k === 'clash' ? `<svg class="ecl wg" viewBox="0 0 30 16" aria-hidden="true">${inner(k)}</svg>` : baseSmall(k);
  eclBig = (state, res) => S.ci && S.ci.ripples && ['clear', 'tail', 'clash'].includes(state) ? ripplesBig(state, res) : ['clear', 'tail', 'clash'].includes(state) ? `<svg class="eclbig wg" viewBox="0 0 110 52" aria-hidden="true"><g transform="translate(10 2) scale(3)">${inner(state)}</g></svg>` : baseBig(state, res);
}
/* the header of one feature in a run shape */
const conHead = (f, g) => { const pass = g.filter(s => s.status === 'passed').length, bad = g.filter(s => s.status === 'failed' || s.status === 'broken').length; return `<div class="row tight"><span class="strong">${f}</span><span class="num xs muted">${pass}/${g.length}</span>${bad ? `<span class="st bad xs">${I('alert')}${bad} did not pass</span>` : ''}</div>`; };
const markAttrs = s => `data-a="rtOpen" data-v="${s.id}" aria-pressed="${S.rt.open === s.id}" aria-label="${s.n + 1}. ${esc(s.name)}: ${ST[s.status][2].toLowerCase()}${s.status === 'pending' || s.status === 'skipped' ? '' : ', ' + s.secs + ' s'}" title="${s.n + 1}. ${esc(s.name)} · ${ST[s.status][2]}${s.status === 'pending' || s.status === 'skipped' ? '' : ' · ' + s.secs + ' s'}"`;
