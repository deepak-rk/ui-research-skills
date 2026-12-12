/* core.js: icons, sample data, helpers, router, shell. All data here is invented. */
'use strict';

/* ---------- icons: one set, 24 grid, stroke 1.75 ---------- */
const ICON = {
  orbit: '<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="12" r="9"/><circle cx="18.4" cy="5.6" r="1.4" fill="currentColor"/>',
  device: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  box: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pulse: '<path d="M3 12h4l2.5-7 5 14 2.5-7h4"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 4v4.5H8M12 7.5V12l3 2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  board: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9.5h17M9.5 9.5v11M15 9.5v11"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  alert: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
  half: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  dot: '<circle cx="12" cy="12" r="6" fill="currentColor"/>',
  ring: '<circle cx="12" cy="12" r="8"/>',
  skip: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  wrench: '<path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3.5 17l3.5 3.5 4.9-5a4.5 4.5 0 0 0 5.6-6l-3 3-2.5-.5-.5-2.5z"/>',
  off: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.6-5.9L20 8.5"/><path d="M20 4v4.5h-4.5"/>',
  chevr: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
  chevd: '<path d="M5.5 9l6.5 6.5L18.5 9"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
  term: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7 10l3 2.5L7 15M12.5 15H17"/>',
  film: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M8 4.5v15M16 4.5v15M3.5 9.5H8M3.5 14.5H8M16 9.5h4.5M16 14.5h4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  rows: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M4.5 20h15"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
  more: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
  cam: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM20 14v.01M17.5 20H20v-2.5M14 20v.01"/>',
  ext: '<path d="M14 4.5h5.5V10M19.5 4.5L11 13M17.5 14v4.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1H10"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  edit: '<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/>',
  usb: '<path d="M12 3v14M12 3l-2.5 3M12 3l2.5 3M7 10v2.5l5 2.5M17 8.5V11l-5 2.5"/><circle cx="12" cy="19" r="2"/>',
  wifi: '<path d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 13a8 8 0 0 1 11 0M9.5 16.2a3.8 3.8 0 0 1 5 0M12 19.5h.01"/>',
  bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  probe: '<circle cx="12" cy="12" r="9" stroke-dasharray="3.2 3.2"/><path d="M8 12.5l2.8 2.8L16 9.5"/>',
  unknown: '<circle cx="12" cy="12" r="9" stroke-dasharray="3.2 3.2"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9M12 17.2h.01"/>',
};
const I = (n, cls) => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ''}</svg>`;

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (q, r) => (r || document).querySelector(q);
const $$ = (q, r) => [...(r || document).querySelectorAll(q)];
const pad = n => String(n).padStart(2, '0');
const hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const dur = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${pad(Math.floor(s % 3600 / 60))} min` : s >= 60 ? `${Math.floor(s / 60)} min ${pad(Math.round(s % 60))} s` : `${Math.round(s)} s`;
const ago = s => s < 60 ? `${Math.round(s)} s ago` : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min ago` : `${Math.floor(s / 86400)} d ago`;
const plural = (n, w, ws) => `${n} ${n === 1 ? w : (ws || w + 's')}`;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const ST = {
  available: ['ok', 'check', 'Available'], inuse: ['live', 'half', 'In use'], offline: ['bad', 'off', 'Offline'], maintenance: ['warn', 'wrench', 'Maintenance'],
  passed: ['ok', 'check', 'Passed'], failed: ['bad', 'x', 'Failed'], broken: ['warn', 'alert', 'Broken'], skipped: ['off', 'skip', 'Skipped'],
  running: ['live', 'half', 'Running'], queued: ['off', 'clock', 'Queued'], pending: ['off', 'ring', 'Not started'], cancelled: ['off', 'stop', 'Cancelled'],
  current: ['ok', 'check', 'Current'], outdated: ['warn', 'alert', 'Outdated'], fresh: ['ok', 'check', 'Reporting'], stale: ['bad', 'alert', 'Stale'],
  clear: ['live', 'check', 'Clear'], clash: ['bad', 'alert', 'Clash'], tail: ['warn', 'half', 'Tail risk'], paused: ['off', 'pause', 'Paused'], on: ['ok', 'check', 'On'],
  verified: ['ok', 'check', 'Verified'], verifying: ['live', 'half', 'Verifying'], mismatch: ['bad', 'x', 'Checksum mismatch'],
  /* the product's real shape (v07): a device being checked, a device whose host has gone quiet, a run before its tests start, a stage */
  smoke: ['live', 'probe', 'Being checked'], unreachable: ['off', 'unknown', 'Unreachable'], preparing: ['live', 'half', 'Preparing'], done: ['ok', 'check', 'Done'], error: ['bad', 'x', 'Error'],
};
let ecl = k => `<svg class="ecl" viewBox="0 0 30 16" aria-hidden="true">${k === 'clash' ? '<path class="lens" d="M15 3.4A5.6 5.6 0 0 1 15 12.6A5.6 5.6 0 0 1 15 3.4Z"/><circle class="a" cx="11.8" cy="8" r="5.6"/><circle class="b" cx="18.2" cy="8" r="5.6"/>' : k === 'tail' ? '<circle class="a" cx="9.4" cy="8" r="5.6"/><circle class="b" cx="20.6" cy="8" r="5.6"/><circle class="touch" cx="15" cy="8" r="2.2"/>' : k === 'none' ? '<circle class="a dash" cx="15" cy="8" r="5.6"/>' : '<circle class="a" cx="7.5" cy="8" r="5.6"/><circle class="b" cx="22.5" cy="8" r="5.6"/>'}</svg>`;
const st = (k, label) => { const s = ST[k] || ['off', 'ring', k]; return `<span class="st ${s[0]}">${k === 'clear' || k === 'clash' || k === 'tail' ? ecl(k) : I(s[1])}${esc(label || s[2])}</span>`; };
const phase = (done, total) => { const c = 2 * Math.PI * 8, f = total ? done / total : 0; return `<svg class="phase" viewBox="0 0 20 20" aria-hidden="true"><circle class="bg" cx="10" cy="10" r="8"/><circle class="fg" cx="10" cy="10" r="8" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - f)).toFixed(2)}"/></svg>`; };
const meter = (label, v, unit) => { const k = v >= 90 ? 'bad' : v >= 70 ? 'warn' : ''; return `<div class="meter ${k}"><span class="muted">${label}</span><span class="track" role="img" aria-label="${label} ${v}${unit || '%'}${k ? (k === 'bad' ? ', over 90' : ', over 70') : ''}"><span class="fill" style="width:${Math.min(100, v)}%"></span><span class="mark" style="left:70%"></span><span class="mark" style="left:90%"></span></span><span class="v num">${k ? I('alert') + ' ' : ''}${v}${unit || '%'}</span></div>`; };
const dots = arr => `<span class="dots" role="img" aria-label="Last ${arr.length} fires: ${arr.filter(x => x === 'p').length} passed, ${arr.filter(x => x === 'f').length} failed, ${arr.filter(x => x === 'b').length} broken, ${arr.filter(x => x === 's').length} missed">${arr.map(x => `<i class="${x === 'p' ? '' : x}"></i>`).join('')}</span>`;

/* ---------- sample data (all invented) ---------- */
const NOW = 10 * 60 + 24;                       /* 10:24, Thursday */
const DAYS = ['Thu 03', 'Fri 04', 'Sat 05', 'Sun 06', 'Mon 07', 'Tue 08', 'Wed 09'];
const HOSTS = [
  { id: 'north', name: 'host-north', os: 'Linux', cpu: 41, ram: 58, disk: 47, down: 86, up: 22, lat: 14, agent: '0.9.4', appium: 'Running', beat: 3, missed: [] },
  { id: 'west', name: 'host-west', os: 'macOS', cpu: 78, ram: 91, disk: 66, down: 54, up: 18, lat: 31, agent: '0.9.3', appium: 'Running', beat: 5, missed: [22, 23, 41] },
  { id: 'east', name: 'host-east', os: 'Linux', cpu: 24, ram: 44, disk: 39, down: 91, up: 25, lat: 12, agent: '0.9.4', appium: 'Running', beat: 2, missed: [] },
];
const HUB = { version: '0.9.4', uptime: '12 d 4 h', db: 'Connected', queue: 1 };
const mkDev = (id, name, plat, os, form, host, conn, state, extra) => Object.assign({ id, name, plat, os, form, host, conn, state, battery: 52 + Math.floor(rng(id.charCodeAt(1) * 31 + id.charCodeAt(2) * 7)() * 47), app: { ver: '4.2.0', code: 412 } }, extra);
const DEVICES = [
  mkDev('a07', 'Android 07', 'Android', '15', 'Phone 6.1 in', 'north', 'USB', 'inuse', { run: 'r2041' }),
  mkDev('a12', 'Android 12', 'Android', '15', 'Phone 6.7 in', 'north', 'USB', 'available'),
  mkDev('a14', 'Android 14', 'Android', '13', 'Phone 6.1 in', 'north', 'USB', 'available', { app: { ver: '4.1.3', code: 398 } }),
  mkDev('a18', 'Android 18', 'Android', '14', 'Phone 6.4 in', 'north', 'Wi-Fi', 'available'),
  mkDev('a21', 'Android 21', 'Android', '14', 'Tablet 11 in', 'north', 'USB', 'maintenance', { note: 'Screen replaced, waiting for a check run' }),
  mkDev('i03', 'iOS 03', 'iOS', '18', 'Phone 6.1 in', 'west', 'USB', 'inuse', { run: 'r2042' }),
  mkDev('i06', 'iOS 06', 'iOS', '17', 'Phone 6.7 in', 'west', 'USB', 'available'),
  mkDev('i08', 'iOS 08', 'iOS', '17', 'Phone 5.4 in', 'west', 'USB', 'offline', { seen: 8040, app: { ver: '4.1.3', code: 398 } }),
  mkDev('i11', 'iOS 11', 'iOS', '18', 'Tablet 11 in', 'west', 'USB', 'available'),
  mkDev('a16', 'Android 16', 'Android', '15', 'Phone 6.1 in', 'east', 'USB', 'available'),
  mkDev('a19', 'Android 19', 'Android', '15', 'Emulator', 'east', 'Local', 'available'),
  mkDev('i15', 'iOS 15', 'iOS', '18', 'Simulator', 'east', 'Local', 'inuse', { run: 'r2043' }),
];
const dev = id => DEVICES.find(d => d.id === id);
const host = id => HOSTS.find(h => h.id === id);
const EVENTS = ['Run passed', 'Build 412 installed', 'Screenshot taken', 'Run failed: 2 scenarios', 'Reconnected after 4 s'];

const RUNS = [
  { id: 'r2041', name: 'Checkout regression', dev: 'a07', branch: 'release/4.2', suite: 'regression', tags: '@checkout and not @wip', stage: 'executing', done: 12, total: 40, fails: 1, elapsed: 168, by: 'you', build: 412, status: 'running' },
  { id: 'r2042', name: 'Account regression', dev: 'i03', branch: 'main', suite: 'regression', tags: '@account', stage: 'executing', done: 27, total: 40, fails: 0, elapsed: 374, by: 'schedule', build: 412, status: 'running' },
  { id: 'r2043', name: 'Install check', dev: 'i15', branch: 'main', suite: 'install', tags: '@install', stage: 'installing', done: 0, total: 12, fails: 0, elapsed: 21, by: 'a teammate', build: 413, status: 'running' },
  { id: 'r2044', name: 'Search smoke', dev: 'a07', branch: 'feature/search-chips', suite: 'smoke', tags: '@search and @smoke', stage: 'queued', done: 0, total: 9, fails: 0, elapsed: 0, by: 'you', build: 413, status: 'queued', wait: 'Android 07 is in use by Checkout regression' },
];
const STAGES = ['queued', 'pulling build', 'installing', 'executing', 'reporting'];
/* ---------- v07: two sample labs ----------
   The five ideas kept from v06 run on the sample lab above, unchanged. The ideas that are new in v07 load lab-real.js straight after this
   file. It swaps in a lab in the shape the product really has (one device per run and per schedule, six stages, five device states, long
   device names) and sets REAL. A shared screen asks REAL only where the two shapes differ, so the v06 ideas draw what they drew in v06. */
let REAL = false;
const DSTATES = ['available', 'inuse', 'maintenance', 'offline'];   /* the device states a list groups by; lab-real.js puts 'smoke' where 'maintenance' is */
const STAGE_LABEL = {};                                             /* stage -> the words for it; empty in v06, where the stage's name is its words */
const stageName = s => STAGE_LABEL[s] || s;
const STAGE_SHORT = {};                                             /* stage -> one word, for a picture; empty in v06 */
const KIND = { test: 'Tests failed', infra: 'Lab problem', precondition: 'Setup problem' };   /* why a failed run failed; only the first counts against the pass rate */
const everyWord = n => n % 60 ? n + ' min' : n === 60 ? 'hour' : n / 60 + ' h';
const cadenceShort = s => s.every ? 'every ' + everyWord(s.every) : s.times.join(', ');
/* the word for a live run: in the real shape a run is "preparing" until its tests start */
const runWord = r => REAL && r.status === 'running' && STAGES.indexOf(r.stage) < STAGES.indexOf('executing') ? 'preparing' : r.status;
const HISTORY = [
  ['r2040', 'Nightly smoke', 'main', 'passed', 40, 0, 0, 0, 1962, 'schedule', '06:30', 6],
  ['r2039', 'Search smoke', 'feature/search-chips', 'passed', 9, 0, 0, 0, 402, 'you', '09:12', 1],
  ['r2038', 'Checkout regression', 'release/4.2', 'failed', 36, 2, 1, 1, 2531, 'schedule', 'Wed 14:00', 3],
  ['r2037', 'Nightly smoke', 'main', 'passed', 40, 0, 0, 0, 2011, 'schedule', 'Wed 21:15', 6],
  ['r2036', 'Account regression', 'main', 'broken', 31, 0, 9, 0, 1410, 'a teammate', 'Wed 16:40', 1],
  ['r2035', 'Release candidate', 'release/4.2', 'passed', 64, 0, 0, 2, 5320, 'schedule', 'Tue 12:30', 2],
  ['r2034', 'Nightly smoke', 'main', 'failed', 38, 2, 0, 0, 2120, 'schedule', 'Tue 21:15', 6],
  ['r2033', 'Install check', 'main', 'cancelled', 4, 0, 0, 8, 96, 'you', 'Tue 11:02', 1],
].map(r => ({ id: r[0], name: r[1], branch: r[2], status: r[3], p: r[4], f: r[5], b: r[6], s: r[7], secs: r[8], by: r[9], at: r[10], devs: r[11] }));

const FEATURES = [['Sign in', 6], ['Search', 8], ['Basket', 9], ['Checkout', 10], ['Profile', 7]];
const SNAMES = {
  'Sign in': ['Sign in with a valid account', 'Reject a wrong password', 'Lock after five wrong tries', 'Reset password by email', 'Stay signed in after restart', 'Sign out clears the session'],
  'Search': ['Search by product name', 'Suggestions appear while typing', 'Filter by price range', 'Sort by newest', 'Empty result shows a hint', 'Recent searches are kept', 'Clear recent searches', 'Open a product from results'],
  'Basket': ['Add one item', 'Add the same item twice', 'Remove an item', 'Change quantity', 'Basket survives restart', 'Apply a voucher', 'Reject an expired voucher', 'Show delivery estimate', 'Empty basket state'],
  'Checkout': ['Pay with a saved card', 'Pay with a new card', 'Decline shows a reason', 'Change delivery address', 'Order summary totals match', 'Order confirmation is shown', 'Receipt email is requested', 'Back from payment keeps the basket', 'Tip is optional', 'Gift message is saved'],
  'Profile': ['Profile header shows the name', 'Edit display name', 'Change avatar', 'Add an address', 'Delete an address', 'Notification settings persist', 'Delete account asks to confirm'],
};
const SCEN = (() => {
  const r = rng(7), out = []; let n = 0;
  const special = { 23: 'failed', 32: 'failed', 33: 'broken', 39: 'skipped' };
  FEATURES.forEach(([f]) => SNAMES[f].forEach(name => { out.push({ n, id: 's' + n, feature: f, name, secs: Math.round(18 + r() * 70 + (n === 23 ? 60 : 0)), status: special[n] || 'passed' }); n++; }));
  return out;
})();
const STEPS = {
  default: [['Given', 'the app is open on the home screen', 2.1], ['When', 'the user completes the action', 6.4], ['Then', 'the expected screen is shown', 1.8]],
  s23: [['Given', 'a signed-in user with one item in the basket', 3.2], ['And', 'a saved card ending 4242', 0.4], ['When', 'the user taps "Pay now"', 1.1], ['Then', 'the order confirmation is shown', 30.0, 'failed'], ['And', 'the basket is empty', 0, 'skipped']],
  s32: [['Given', 'a signed-in user on the checkout screen', 2.8], ['When', 'the user adds a gift message of 120 characters', 4.6], ['Then', 'the gift message is saved', 12.2, 'failed']],
  s33: [['Given', 'a signed-in user on the profile screen', 0, 'broken']],
};
const FAIL = {
  s23: { line: 238, msg: 'Expected element "order-confirmation" to be displayed within 30 s, but it was not found.', where: 'checkout.steps: line 142', shot: true },
  s32: { line: 328, msg: 'Expected text "Saved" but found "Could not save. Try again."', where: 'checkout.steps: line 201', shot: true },
  s33: { line: 333, msg: 'Session could not be created: the device did not respond within 60 s.', where: 'hooks: before scenario', shot: false },
};

const SCHEDULES = [
  { id: 'nightly', name: 'Nightly smoke', times: ['06:30', '21:15'], days: [0, 1, 2, 3, 4, 5, 6], devs: ['a07', 'a12', 'a14', 'i03', 'i06', 'a16'], p50: 34, p90: 52, runs: 28, last: ['p', 'p', 'f', 'p', 'p', 'p', 'p', 'p', 'p', 'p'], enabled: true, owner: 'QA platform', suite: 'smoke', tags: '@smoke', branch: 'main' },
  { id: 'checkout', name: 'Checkout regression', times: ['14:00'], days: [0, 1, 2, 3, 4, 5, 6], devs: ['a07', 'a12', 'i03'], p50: 44, p90: 60, runs: 19, last: ['p', 'p', 'p', 'f', 'p', 'b', 'p', 'p', 'p', 'f'], enabled: true, owner: 'Payments', suite: 'regression', tags: '@checkout and not @wip', branch: 'release/4.2' },
  { id: 'rc', name: 'Release candidate', times: ['12:30'], days: [1, 5], devs: ['a07', 'a14'], p50: 92, p90: 104, runs: 8, last: ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'], enabled: true, owner: 'Release', suite: 'full', tags: 'not @wip', branch: 'release/4.2' },
  { id: 'tablet', name: 'Tablet layout', times: ['22:30'], days: [2, 3], devs: ['i06', 'i11'], p50: 51, p90: 70, runs: 6, last: ['p', 'p', 's', 'p', 'p', 'p'], enabled: true, owner: 'Design systems', suite: 'layout', tags: '@tablet', branch: 'main' },
  { id: 'locale', name: 'Locale sweep', times: ['03:00'], days: [4], devs: ['a16', 'a19'], p50: 0, p90: 0, runs: 0, last: [], enabled: false, pausedUntil: 'Mon 14 Dec', owner: 'you', suite: 'locale', tags: '@locale', branch: 'main' },
];
const sched = id => SCHEDULES.find(s => s.id === id);
/* Which of a schedule's devices did not pass, for each fire in `last` that went wrong: { index of the fire: index of the device }.
   Checkout regression fails twice on the same phone, which is the pattern a history is read for. Unless said, it is the second device. */
const WHO = { nightly: { 2: 3 }, checkout: { 3: 1, 5: 2, 9: 1 } };
const badDev = (s, j) => Math.min(s.devs.length - 1, (WHO[s.id] || {})[j] ?? 1);

const BUILDS = [
  { n: 413, app: 'Sample Shop', plat: 'iOS', ver: '4.2.1', branch: 'main', commit: 'Fix receipt rounding for tips', type: 'Debug', size: 84.2, sum: 'verified', on: 1, at: 2400, src: 'CI upload' },
  { n: 413, app: 'Sample Shop', plat: 'Android', ver: '4.2.1', branch: 'main', commit: 'Fix receipt rounding for tips', type: 'Debug', size: 41.7, sum: 'verifying', on: 0, at: 2400, src: 'CI upload' },
  { n: 412, app: 'Sample Shop', plat: 'Android', ver: '4.2.0', branch: 'release/4.2', commit: 'Release 4.2.0', type: 'Release', size: 38.9, sum: 'verified', on: 6, at: 90000, src: 'CI upload' },
  { n: 412, app: 'Sample Shop', plat: 'iOS', ver: '4.2.0', branch: 'release/4.2', commit: 'Release 4.2.0', type: 'Release', size: 79.5, sum: 'verified', on: 3, at: 90000, src: 'CI upload' },
  { n: 409, app: 'Sample Shop', plat: 'Android', ver: '4.2.0-rc2', branch: 'feature/search-chips', commit: 'Search chips: keep selection on back', type: 'Debug', size: 42.0, sum: 'mismatch', on: 0, at: 180000, src: 'Fetched from URL' },
  { n: 398, app: 'Sample Shop', plat: 'Android', ver: '4.1.3', branch: 'release/4.1', commit: 'Release 4.1.3', type: 'Release', size: 37.6, sum: 'verified', on: 1, at: 1200000, src: 'CI upload' },
  { n: 398, app: 'Sample Shop', plat: 'iOS', ver: '4.1.3', branch: 'release/4.1', commit: 'Release 4.1.3', type: 'Release', size: 78.8, sum: 'verified', on: 1, at: 1200000, src: 'CI upload' },
];

/* ---------- state ---------- */
const S = {
  theme: 'dark', accent: 'polar', demo: {}, tick: 0, fresh: 2, paused: false,
  tails: {}, toastId: 0,
};
const LOGMSG = ['Session ready', 'Tap "Add to basket"', 'Wait for element "basket-count"', 'Assert text equals "1"', 'Screenshot saved', 'Scroll to "Pay now"', 'Type into "search-field"', 'Element found after 420 ms', 'Step passed', 'Scenario passed'];
function seedTails() {
  RUNS.forEach((r, i) => {
    const g = rng(40 + i), t0 = NOW * 60 - 20;
    S.tails[r.id] = r.status === 'queued'
      ? [['INFO', 'Run accepted'], ['INFO', 'Suite and tags validated: 9 scenarios'], ['INFO', 'Build 413 is already cached on host-north'], ['INFO', 'Waiting for ' + dev('a07').name], ['INFO', 'Queue position 1']].map((x, k) => ({ t: t0 + k, lv: x[0], m: x[1] }))
      : r.stage === 'installing'
        ? [['INFO', 'Run accepted'], ['INFO', 'Pulling build 413 (84.2 MB)'], ['INFO', 'Checksum verified'], ['INFO', 'Installing on ' + dev('i15').name], ['INFO', 'Install 62%']].map((x, k) => ({ t: t0 + k * 4, lv: x[0], m: x[1] }))
        : Array.from({ length: 5 }, (_, k) => ({ t: t0 + k * 4, lv: g() > 0.85 ? 'WARN' : 'INFO', m: LOGMSG[Math.floor(g() * LOGMSG.length)] }));
  });
}
seedTails();
const clock = secs => { const s = ((secs % 86400) + 86400) % 86400; return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(Math.floor(s % 60)); };

/* ---------- views registry, router ---------- */
const V = {};          /* name -> { title, crumbs(args), render(args), live(args), demo:[[id,label]] } */
const A = {};          /* action name -> fn(el, ev) */
const NAV = [
  ['Watch', [['home', 'Observatory', 'orbit'], ['live', 'Live runs', 'pulse'], ['history', 'History', 'history']]],
  ['Lab', [['devices', 'Devices', 'device'], ['fleet', 'Fleet', 'server'], ['builds', 'Builds', 'box']]],
  ['Plan', [['runner', 'Runner', 'play'], ['schedules', 'Schedules', 'calendar']]],
  ['Understand', [['analytics', 'Analytics', 'chart'], ['board', 'Status board', 'board'], ['activity', 'Activity', 'list']]],
];
const PARENT = { device: 'devices', run: 'history', schedule: 'schedules', assistant: 'schedules', build: 'builds', execution: 'runner', states: 'activity' };
function route() { const p = (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0].split('/'); return { name: V[p[0]] ? p[0] : 'home', args: p.slice(1) }; }
const go = h => { location.hash = h; };
const demo = () => S.demo[route().name] || 'default';

function draw(keepScroll) {
  const { name, args } = route(), v = V[name], root = $('#view');
  const act = document.activeElement, key = act && root.contains(act) ? (act.dataset.k || (act.dataset.a ? act.dataset.a + '|' + (act.dataset.v || '') : act.id)) : null;
  const sel = key && act.selectionStart != null ? [act.selectionStart, act.selectionEnd] : null;
  root.innerHTML = v.render(args);
  /* a home picture is drawn for the width of its box (see picW). The first paint only has an estimate; if the box turned out different, draw again */
  if (v.pic) { const b = $(v.pic), w = b ? b.clientWidth : 0; if (w && Math.abs(w - S.picW) > 1) { S.picW = w; root.innerHTML = v.render(args); } }
  const crumbs = [['Mobile Hub', '#/home'], ...(v.crumbs ? v.crumbs(args) : [[v.title]])];
  $('#crumbs').innerHTML = crumbs.map((c, i) => i === crumbs.length - 1 ? `<span aria-current="page">${esc(c[0])}</span>` : `<a href="${c[1]}">${esc(c[0])}</a>${I('chevr')}`).join('');
  document.title = crumbs[crumbs.length - 1][0] + ' · Mobile Hub';
  const cur = name === 'run' && RUNS.some(r => r.id === args[0]) ? 'live' : PARENT[name] || name;
  $$('[data-nav]').forEach(a => a.dataset.nav === cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const ds = $('#demoState'), opts = v.demo || [];
  ds.parentElement.classList.toggle('hide', !opts.length);
  ds.innerHTML = [['default', 'With data'], ...opts].map(o => `<option value="${o[0]}"${demo() === o[0] ? ' selected' : ''}>${esc(o[1])}</option>`).join('');
  if (key) { const el = $$('[data-k],[data-a],[id]', root).find(e => (e.dataset.k || (e.dataset.a ? e.dataset.a + '|' + (e.dataset.v || '') : e.id)) === key); if (el) { el.focus({ preventScroll: true }); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text input */ } } }
  if (!keepScroll) { window.scrollTo(0, 0); }
}
const redraw = () => draw(true);

/* ---------- pictures are drawn for the width they get, not shrunk to it ---------- */
/* picW: the width of the box the home picture sits in. Measured after each draw; before the first one, worked out from the layout rules. */
S.picW = 0;
function picW() {
  if (S.picW) return S.picW;
  const v = $('#view'), cs = getComputedStyle(v), w = v.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  return Math.max(220, (window.innerWidth > 1100 ? (w - 24) * (V[route().name].picFr || 0.6) : w) - 34);
}
const picK = (vb, max) => Math.min(max || 1e9, picW()) / vb;      /* screen pixels per drawing unit, for a drawing vb units wide */
const fsU = (px, k, min) => Math.max(min || 0, px / k);            /* a text size in drawing units that lands at px on screen */
let picTimer = 0;
window.addEventListener('resize', () => { clearTimeout(picTimer); picTimer = setTimeout(() => { const v = V[route().name], b = v.pic && $(v.pic); if (b && Math.abs(b.clientWidth - S.picW) > 1) redraw(); }, 120); });
function part(id, html) { const el = document.getElementById(id); if (el) el.innerHTML = html; }

/* ---------- shell ---------- */
function shell() {
  const liveN = () => RUNS.filter(r => r.status === 'running').length;
  document.body.innerHTML = `
<a class="skip" href="#view">Skip to content</a>
<div class="study" role="region" aria-label="Design study controls">
  <span class="strong">Mobile Hub design study v07</span><span class="muted">All names and numbers on this page are invented.</span>
  <span class="right row wrap tight">
    <label class="hide">Show state <select id="demoState" data-i="demoState"></select></label>
    <label>Idea <select data-i="concept" id="conceptSel">${[['New in v07', IDEAS.filter(i => i[3])], ['From v06', IDEAS.filter(i => !i[3])]].map(g => g[1].length ? `<optgroup label="${g[0]}">${g[1].map(i => `<option value="${i[0]}">${i[1]}</option>`).join('')}</optgroup>` : '').join('')}</select></label>
    <a href="#/ideas">Component ideas</a>
    <label id="accentLab">Accent <select data-i="accent"><option value="polar">Polar blue</option><option value="aurora">Aurora teal</option></select></label>
    <button class="btn sm" data-a="theme" id="themeBtn">${I('sun')}Light</button>
  </span>
</div>
<div class="shell">
  <aside class="side">
    <a class="brand" href="#/home"><svg viewBox="0 0 28 28" aria-hidden="true" class="i"><circle cx="14" cy="14" r="11.5"/><circle cx="14" cy="14" r="6"/><circle cx="14" cy="14" r="1.6" fill="currentColor"/><circle cx="22.1" cy="5.9" r="1.8" fill="currentColor"/></svg>Mobile Hub</a>
    <nav aria-label="Main" class="col loose">
      ${NAV.map(([g, items]) => `<div class="nav"><div class="nav-h">${g}</div>${items.map(([id, label, ic]) => `<a href="#/${id}" data-nav="${id}">${I(ic)}${label}${id === 'live' ? `<span class="count num" id="navLive">${liveN()}</span>` : ''}</a>`).join('')}</div>`).join('')}
    </nav>
    <div class="side-foot">
      <button class="btn" data-a="palette">${I('search')}Search<span class="kbd right">Ctrl K</span></button>
      <span class="xs muted">Hub ${HUB.version} · signed in as an operator</span>
    </div>
  </aside>
  <div class="main">
    <header class="top">
      <nav class="crumbs grow" id="crumbs" aria-label="Breadcrumb"></nav>
      <span class="fresh" id="fresh"></span>
      <button class="btn icon-btn ghost" data-a="palette" aria-label="Search and jump (Ctrl K)">${I('search')}</button>
    </header>
    <main class="view" id="view" tabindex="-1"></main>
  </div>
</div>
<nav class="tabbar" aria-label="Main, compact">
  ${[['home', 'Home', 'orbit'], ['devices', 'Devices', 'device'], ['live', 'Live', 'pulse'], ['schedules', 'Schedules', 'calendar']].map(([id, l, ic]) => `<a href="#/${id}" data-nav="${id}">${I(ic)}${l}</a>`).join('')}
  <button data-a="palette">${I('menu')}More</button>
</nav>
<dialog id="dlg" aria-labelledby="dlgTitle"></dialog>
<dialog id="pal" class="pal" aria-label="Search and jump"></dialog>
<div class="toasts" id="toasts" role="status" aria-live="polite"></div>`;
  freshness();
}
function freshness() {
  const el = $('#fresh'); if (!el) return;
  el.innerHTML = S.paused
    ? `${I('pause')}<span>Paused</span><button class="btn sm" data-a="pauseLive">Resume</button>`
    : `${I('dot')}<span><span class="lbl">Live · updated </span><span id="freshN" class="num">${S.fresh}</span> s ago</span><button class="btn sm ghost" data-a="pauseLive" aria-label="Pause live updates">${I('pause')}</button>`;
  $('#fresh svg').style.color = S.paused ? '' : 'var(--accent)';
}

/* ---------- overlays ---------- */
function dialog(title, body, foot, wide) {
  const d = $('#dlg'); d.className = wide ? 'wide' : '';
  d.innerHTML = `<div class="dh"><h2 id="dlgTitle" class="grow">${title}</h2><button class="btn icon-btn ghost sm" data-a="closeDlg" aria-label="Close">${I('x')}</button></div><div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ''}`;
  if (!d.open) d.showModal();
}
A.closeDlg = () => $('#dlg').close();
function toast(msg, icon) {
  const id = 't' + (++S.toastId);
  $('#toasts').insertAdjacentHTML('beforeend', `<div class="toast" id="${id}">${I(icon || 'check')}<span>${esc(msg)}</span></div>`);
  setTimeout(() => { const t = document.getElementById(id); if (t) t.remove(); }, 4500);
}
function copy(text, what) {
  const ok = () => toast(`${what} copied`), no = () => toast(`Couldn't copy ${what.toLowerCase()}. Select it and copy by hand.`, 'alert');
  try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); }
}
A.copy = el => copy(el.dataset.v, el.dataset.what || 'Text');
A.soon = el => toast(el.dataset.v || 'Done (nothing real was changed in this mock)');
A.theme = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; applyTheme(); };
A.accent = el => { S.accent = el.value; applyTheme(); };
/* [concept, name, page, new in v07]. The Idea list shows the new ones first, then the ones from v06. */
const IDEAS = [['plate', 'Well plate', 'plate.html', 1],
  ['abacus', 'Abacus', 'abacus.html', 1],
  ['signal', 'Signal box', 'signal.html', 1],
  ['control', 'Control room', 'control.html', 1],
  ['observatory', 'Observatory', 'full-app.html'], ['greenhouse', 'Greenhouse', 'greenhouse.html'], ['hive', 'Hive', 'hive.html'], ['sonar', 'Sonar', 'sonar.html'], ['weather', 'Weather station', 'weather.html']];
const CONCEPT = document.documentElement.dataset.concept || 'observatory';
/* each idea is its own page; the theme and the component ideas that are switched on travel in the address so the switch keeps them */
A.concept = el => { const q = new URLSearchParams(location.search); q.set('theme', S.theme); const on = Object.keys(S.ci || {}).filter(k => S.ci[k]); on.length ? q.set('ci', on.join('-')) : q.delete('ci'); location.href = IDEAS.find(i => i[0] === el.value)[2] + '?' + q + location.hash; };
A.demoState = el => { S.demo[route().name] = el.value; draw(); };
A.pauseLive = () => { S.paused = !S.paused; freshness(); };
function applyTheme() {
  /* In forced colours the page takes the system's palette. The drawings keep their own colours, so the theme must be the one that matches that palette. */
  if (window.matchMedia && matchMedia('(forced-colors: active)').matches) S.theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  const r = document.documentElement; r.dataset.theme = S.theme; r.dataset.accent = S.accent;
  const b = $('#themeBtn'); if (b) b.innerHTML = S.theme === 'dark' ? I('sun') + 'Light' : I('moon') + 'Dark';
  const m = $('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(r).getPropertyValue('--main').trim();
}

/* ---------- command palette ---------- */
function palItems() {
  return [
    ...NAV.flatMap(([g, items]) => items.map(([id, label, ic]) => ({ label, hint: g, href: '#/' + id, ic }))),
    ...DEVICES.map(d => ({ label: d.name, hint: `Device · ${host(d.host).name}`, href: '#/device/' + d.id, ic: 'device' })),
    ...RUNS.map(r => ({ label: `${r.name} (${r.id})`, hint: 'Live run', href: '#/run/' + r.id, ic: 'pulse' })),
    ...HISTORY.map(r => ({ label: `${r.name} (${r.id})`, hint: 'Finished run', href: '#/run/' + r.id, ic: 'history' })),
    ...SCHEDULES.map(s => ({ label: s.name, hint: 'Schedule', href: '#/schedule/' + s.id, ic: 'calendar' })),
    { label: 'Scheduling assistant', hint: 'Plan', href: '#/assistant/nightly', ic: 'calendar' },
    { label: 'Empty, loading and error states', hint: 'Reference', href: '#/states', ic: 'list' },
  ];
}
A.palette = () => {
  const d = $('#pal'); S.palQ = ''; S.palI = 0;
  d.innerHTML = `<input type="text" id="palQ" data-i="palQ" placeholder="Jump to a page, device, run or schedule…" aria-label="Search" autocomplete="off" spellcheck="false"><ul id="palList" role="listbox"></ul>`;
  d.showModal(); palDraw();
};
function palDraw() {
  const q = S.palQ.toLowerCase(), items = palItems().filter(x => (x.label + ' ' + x.hint).toLowerCase().includes(q)).slice(0, 40);
  S.palN = items; S.palI = Math.min(S.palI, Math.max(0, items.length - 1));
  part('palList', items.length ? items.map((x, i) => `<li role="option"><button data-a="palGo" data-v="${i}" aria-selected="${i === S.palI}">${I(x.ic)}<span class="grow">${esc(x.label)}</span><span class="muted xs">${esc(x.hint)}</span></button></li>`).join('') : `<li class="muted" style="padding:var(--s4)">Nothing matches “${esc(S.palQ)}”. Try a device name or a run id.</li>`);
}
A.palQ = el => { S.palQ = el.value; S.palI = 0; palDraw(); };
A.palGo = el => { const x = S.palN[+el.dataset.v]; $('#pal').close(); if (x) go(x.href); };

/* ---------- events ---------- */
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
  if (el.tagName === 'A' && !el.getAttribute('href')) ev.preventDefault();
  const f = A[el.dataset.a]; if (f) f(el, ev);
});
const onIn = ev => { const el = ev.target.closest('[data-i]'); if (el && A[el.dataset.i]) A[el.dataset.i](el, ev); };
document.addEventListener('input', onIn);
document.addEventListener('keydown', ev => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); A.palette(); return; }
  if ($('#pal') && $('#pal').open) {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); S.palI = Math.max(0, Math.min((S.palN || []).length - 1, S.palI + (ev.key === 'ArrowDown' ? 1 : -1))); palDraw(); const s = $('#palList [aria-selected="true"]'); if (s) s.scrollIntoView({ block: 'nearest' }); }
    if (ev.key === 'Enter') { ev.preventDefault(); const x = (S.palN || [])[S.palI]; $('#pal').close(); if (x) go(x.href); }
  }
});
document.addEventListener('click', ev => { const d = ev.target; if (d.tagName === 'DIALOG' && d.open) { const r = d.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) d.close(); } });
window.addEventListener('hashchange', () => { const d = $('#dlg'); if (d && d.open) d.close(); draw(); $('#view').focus({ preventScroll: true }); });

/* ---------- simulated live data ---------- */
function simulate() {
  if (S.paused || document.hidden) return;
  S.tick++; S.fresh = 0;
  RUNS.forEach((r, i) => {
    if (r.status !== 'running') return;
    r.elapsed += 3;
    const g = rng(S.tick * 31 + i), tail = S.tails[r.id], t = NOW * 60 + S.tick * 3;
    if (r.stage === 'installing') { if (S.tick % 4 === 0) { r.stage = REAL ? 'preflight' : 'executing'; tail.push({ t, lv: 'INFO', m: REAL ? 'Install finished. Checking that the app starts' : 'Install finished. Starting 12 scenarios' }); } else tail.push({ t, lv: 'INFO', m: `Install ${Math.min(99, 62 + S.tick * 9)}%` }); }
    else if (r.stage === 'preflight') { r.stage = 'executing'; tail.push({ t, lv: 'INFO', m: `The app starts. Running ${r.total} scenarios` }); }
    else if (r.stage === 'executing') {
      if (r.done < r.total && g() > 0.45) { r.done++; tail.push({ t, lv: 'INFO', m: `Scenario ${r.done} of ${r.total} passed` }); if (r.done === r.total) { r.stage = 'reporting'; tail.push({ t, lv: 'INFO', m: 'Writing the report' }); } }
      else tail.push({ t, lv: g() > 0.9 ? 'WARN' : 'INFO', m: LOGMSG[Math.floor(g() * LOGMSG.length)] });
    }
    while (tail.length > 5) tail.shift();
  });
  const { name, args } = route(); if (V[name].live) V[name].live(args);
  part('freshN', 0); const nl = $('#navLive'); if (nl) nl.textContent = RUNS.filter(r => r.status === 'running').length;
}
function boot() {
  const q = new URLSearchParams(location.search);
  S.theme = q.get('theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  if (q.get('accent')) S.accent = q.get('accent');
  shell(); applyTheme(); $('[data-i="accent"]').value = S.accent; $('#conceptSel').value = CONCEPT; if (CONCEPT !== 'observatory') $('#accentLab').classList.add('hide'); draw();
  setInterval(simulate, 3000);
  setInterval(() => { if (!S.paused) { S.fresh++; part('freshN', S.fresh); } }, 1000);
}
