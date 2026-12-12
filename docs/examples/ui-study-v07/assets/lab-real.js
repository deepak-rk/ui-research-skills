/* lab-real.js: the sample lab in the shape the product really has. All data here is invented.
   Loaded by the ideas that are new in v07, straight after core.js and before any screen is defined. The five ideas kept from v06 do not
   load it: they keep v06's sample lab, so they draw exactly what they drew in v06.

   What differs from v06's lab, and why (the product's own data shapes say so):
   - a run and a schedule each target ONE device;
   - a schedule's cadence is "every N minutes" or "weekly at HH:MM on chosen weekdays", and the hub refuses two schedules on one device
     that fire under 30 minutes apart;
   - a run has six stages, not four; a failed run says whether the tests, the lab or the setup failed;
   - a device is available, being checked, in use, offline, or unreachable (its host stopped reporting); there is no "maintenance";
   - devices carry long model names, several of them alike, not short codes.
   Ids are the same as in v06 (a07, r2038, checkout), so a link opens the same thing in every idea. */
'use strict';
REAL = true;
DSTATES[2] = 'smoke';
STAGES.splice(0, STAGES.length, 'queued', 'pulling', 'restoring', 'installing', 'preflight', 'executing', 'reporting');
Object.assign(STAGE_LABEL, { queued: 'queued', pulling: 'pulling code', restoring: 'restoring cache', installing: 'installing app', preflight: 'app preflight', executing: 'running tests', reporting: 'collecting results' });
Object.assign(STAGE_SHORT, { pulling: 'pull', restoring: 'cache', installing: 'install', preflight: 'preflight', executing: 'tests', reporting: 'collect' });   /* one word each, for a picture */
const RULE_MIN = 30;   /* the hub refuses two schedules on one device that fire under this many minutes apart */

/* ---------- hosts: how many devices each may hold, and how many cores it has ---------- */
Object.assign(host('north'), { max: 8, cores: 16 }); Object.assign(host('west'), { max: 6, cores: 10 }); Object.assign(host('east'), { max: 4, cores: 8 });

/* ---------- devices: long names, three of them the same model ---------- */
DEVICES.splice(0, DEVICES.length,
  mkDev('a07', 'Android phone 12 Pro Max', 'Android', '15', 'Phone 6.7 in', 'north', 'USB', 'inuse', { run: 'r2041', temp: 36, free: 41 }),
  mkDev('a12', 'Android phone 12 Pro', 'Android', '15', 'Phone 6.1 in', 'north', 'USB', 'available', { temp: 31, free: 58 }),
  mkDev('a14', 'Android phone 10 Lite', 'Android', '13', 'Phone 6.1 in', 'north', 'USB', 'available', { app: { ver: '4.1.3', code: 398 }, temp: 30, free: 22 }),
  mkDev('a18', 'Android phone 14 Ultra 5G', 'Android', '14', 'Phone 6.8 in', 'north', 'Wi-Fi', 'available', { temp: 41, free: 35 }),
  mkDev('a21', 'Android tablet 11 inch Wi-Fi', 'Android', '14', 'Tablet 11 in', 'north', 'USB', 'smoke', { note: 'Plugged in again 40 s ago. The hub is checking it before it takes a run.', temp: 29, free: 64 }),
  mkDev('i03', 'iOS phone 15 Pro Max', 'iOS', '18', 'Phone 6.7 in', 'west', 'USB', 'inuse', { run: 'r2042', temp: 35, free: 47 }),
  mkDev('i06', 'iOS phone 15 Plus', 'iOS', '17', 'Phone 6.7 in', 'west', 'USB', 'available', { temp: 30, free: 71 }),
  mkDev('i08', 'iOS phone 13 mini', 'iOS', '17', 'Phone 5.4 in', 'west', 'USB', 'offline', { seen: 8040, app: { ver: '4.1.3', code: 398 }, temp: null, free: null }),
  mkDev('i11', 'iOS tablet 11 inch (5th generation)', 'iOS', '18', 'Tablet 11 in', 'west', 'USB', 'available', { temp: 31, free: 3 }),
  mkDev('a16', 'Android phone 12 Pro, unit 2', 'Android', '15', 'Phone 6.1 in', 'east', 'USB', 'available', { temp: 30, free: 52 }),
  mkDev('a19', 'Android emulator, API level 35', 'Android', '15', 'Emulator', 'east', 'Local', 'available', { temp: null, free: 80 }),
  mkDev('i15', 'iOS simulator, phone 16 Pro', 'iOS', '18', 'Simulator', 'east', 'Local', 'inuse', { run: 'r2043', temp: null, free: 76 }));

/* ---------- runs: one device each ---------- */
RUNS[1].by = 'a teammate';
RUNS[3].wait = dev('a07').name + ' is in use by Checkout regression';
HISTORY.splice(0, HISTORY.length, ...[
  ['r2040', 'Morning smoke', 'main', 'passed', 40, 0, 0, 0, 1962, 'schedule', '06:30', 'i03'],
  ['r2039', 'Search smoke', 'feature/search-chips', 'passed', 9, 0, 0, 0, 402, 'you', '09:12', 'a12'],
  ['r2038', 'Checkout regression', 'release/4.2', 'failed', 36, 2, 1, 1, 2531, 'schedule', 'Wed 14:00', 'a07', 'test'],
  ['r2037', 'Nightly smoke', 'main', 'passed', 40, 0, 0, 0, 2011, 'schedule', 'Wed 21:15', 'a12'],
  ['r2036', 'Account regression', 'main', 'failed', 31, 0, 9, 0, 1410, 'schedule', 'Wed 20:30', 'i06', 'infra'],
  ['r2035', 'Release candidate', 'release/4.2', 'passed', 64, 0, 0, 2, 5320, 'schedule', 'Tue 12:30', 'a07'],
  ['r2034', 'Nightly smoke', 'main', 'failed', 38, 2, 0, 0, 2120, 'schedule', 'Tue 21:15', 'a12', 'test'],
  ['r2033', 'Install check', 'main', 'cancelled', 4, 0, 0, 8, 96, 'you', 'Tue 11:02', 'a16'],
  /* a run that stopped before any test started: there is no shape of scenarios to draw, only the stage it stopped at */
  ['r2032', 'Tablet layout', 'main', 'failed', 0, 0, 0, 0, 74, 'schedule', 'Sun 22:30', 'i11', 'precondition', 'installing', 'The app could not be installed: build 413 is not signed for this device.'],
].map(r => ({ id: r[0], name: r[1], branch: r[2], status: r[3], p: r[4], f: r[5], b: r[6], s: r[7], secs: r[8], by: r[9], at: r[10], dev: r[11], kind: r[12] || null, diedAt: r[13] || null, err: r[14] || null })));

/* ---------- schedules: one device each; weekly at a time, or every N minutes ---------- */
/* cad: ['14:00', [days]] for weekly (days as indexes into DAYS, today is 0), or a number of minutes for an interval.
   times and days are worked out from the cadence, so the clash engine reads both kinds the same way. */
const mkSched = (id, name, devId, cad, p50, p90, runs, last, more) => Object.assign({
  id, name, dev: devId, devs: [devId], enabled: true, p50, p90, runs, last,
  every: typeof cad === 'number' ? cad : 0, at: typeof cad === 'number' ? null : cad[0],
  times: typeof cad === 'number' ? Array.from({ length: Math.floor(1440 / cad) }, (_, i) => hm(i * cad)) : [cad[0]],
  days: typeof cad === 'number' ? [0, 1, 2, 3, 4, 5, 6] : cad[1],
}, more);
const allPassed = n => Array(n).fill('p'), EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
SCHEDULES.splice(0, SCHEDULES.length,
  mkSched('checkout', 'Checkout regression', 'a07', ['14:00', EVERY_DAY], 44, 60, 19, ['p', 'p', 'p', 'f', 'p', 'b', 'p', 'p', 'p', 'f'], { owner: 'Payments', suite: 'regression', tags: '@checkout and not @wip', branch: 'release/4.2' }),
  mkSched('rc', 'Release candidate', 'a07', ['12:30', [1, 5]], 92, 104, 8, allPassed(8), { owner: 'Release', suite: 'full', tags: 'not @wip', branch: 'release/4.2' }),
  mkSched('nightly', 'Nightly smoke', 'a12', ['21:15', EVERY_DAY], 34, 52, 28, ['p', 'p', 'f', 'p', 'p', 'p', 'p', 'p', 'f', 'p'], { owner: 'QA platform', suite: 'smoke', tags: '@smoke', branch: 'main' }),
  mkSched('morning', 'Morning smoke', 'i03', ['06:30', EVERY_DAY], 33, 49, 28, allPassed(10), { owner: 'QA platform', suite: 'smoke', tags: '@smoke', branch: 'main' }),
  mkSched('account', 'Account regression', 'i06', ['20:30', [4, 6]], 38, 58, 12, ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'b'], { owner: 'Accounts', suite: 'regression', tags: '@account', branch: 'main' }),
  mkSched('evening', 'Evening smoke', 'i06', ['21:15', EVERY_DAY], 30, 41, 20, ['p', 'p', 'p', 'p', 'p', 's', 'p', 'p', 'p', 'p'], { owner: 'QA platform', suite: 'smoke', tags: '@smoke', branch: 'main' }),
  mkSched('tablet', 'Tablet layout', 'i11', ['22:30', [2, 3]], 51, 70, 6, ['p', 'p', 's', 'p', 'p', 'b'], { owner: 'Design systems', suite: 'layout', tags: '@tablet', branch: 'main' }),
  mkSched('install', 'Install check', 'a16', 240, 6, 9, 40, allPassed(10), { owner: 'Release', suite: 'install', tags: '@install', branch: 'main' }),
  mkSched('launch', 'Launch check', 'a19', 30, 4, 7, 200, ['p', 'p', 'p', 'p', 'p', 'p', 'p', 's', 'p', 'p'], { owner: 'QA platform', suite: 'smoke', tags: '@launch', branch: 'main' }),
  mkSched('locale', 'Locale sweep', 'a16', ['03:00', [4]], 0, 0, 0, [], { enabled: false, pausedUntil: 'Mon 14 Dec', owner: 'you', suite: 'locale', tags: '@locale', branch: 'main' }));
/* what the last fire of each schedule did, in the hub's own four words: started, queued, skipped, failed */
const LAST_FIRE = { checkout: ['started', 'Wed 14:00'], rc: ['started', 'Tue 12:30'], nightly: ['started', 'Wed 21:15'], morning: ['started', 'Today 06:30'], account: ['started', 'Wed 20:30'], evening: ['queued', 'Wed 21:15', 'Account regression was still on the device; it started 13 min late'], tablet: ['failed', 'Sun 22:30', 'The run stopped at "installing app"'], install: ['started', 'Today 08:00'], launch: ['started', 'Today 10:00'], locale: null };

/* the finished runs behind each schedule's latest fires, newest first */
const FIRE_RUNS = { checkout: ['r2038'], rc: ['r2035'], nightly: ['r2037', 'r2034'], morning: ['r2040'], account: ['r2036'], tablet: ['r2032'] };
seedTails();   /* the live log tails name devices; write them again with the names above */
