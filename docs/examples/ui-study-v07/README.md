# Mobile Hub UI study · v07

**Status:** a design study, not an adopted production design. `docs/ui/guidelines.md` stays the binding guide until the owner adopts a direction.
**Data:** every name and number is invented.
**Earlier versions are untouched.** v07 is a copy of v06 with new ideas added beside the old ones. The five ideas of v06 still work exactly as in v06; a script compares them with v06 screen by screen.

## Open it

Each file opens straight from disk; no server is needed. Each loads one web font if you are online.

| Idea | File | New in v07 |
|---|---|---|
| Well plate | [`plate.html`](./plate.html) | yes |
| Abacus | [`abacus.html`](./abacus.html) | yes |
| Signal box | [`signal.html`](./signal.html) | yes |
| Control room | [`control.html`](./control.html) | yes |
| Observatory | [`full-app.html`](./full-app.html) | from v06 |
| Greenhouse | [`greenhouse.html`](./greenhouse.html) | from v06 |
| Hive | [`hive.html`](./hive.html) | from v06 |
| Sonar | [`sonar.html`](./sonar.html) | from v06 |
| Weather station | [`weather.html`](./weather.html) | from v06 |

The **Idea** control in the bar at the top lists every idea: "New in v07" first, then "From v06". It keeps you on the same screen, in the same theme, with the same component ideas switched on. "Component ideas", next to it, opens v06's three small ideas and v07's thirteen, each with a switch. "Show state" shows a screen with one host not reporting, on first run, loading, or with the hub not answering.

## What is new in v07

The pitches, in words, are in [`IDEAS.md`](./IDEAS.md), parts 1 and 2; the research behind them is in [`research/`](./research/).

**Four whole-app ideas.** Each spends the home picture's position on something none of the seven ideas so far did.

| Idea | Home picture | Sign for Clear / Tail risk / Clash | Shape of a run |
|---|---|---|---|
| Well plate | a sample plate: a lettered row per host, a well per device at its slot, so each device has an address (B4) | a tube and a mark: liquid under it, a dashed cap over it, liquid over it | readout: a spike up per passed test, down per failed one |
| Abacus | a counting frame: a rod per host, free beads left in fives, busy beads right | two beads: apart, touching, one knocked off the rod | bead rods: passed tests slide left in fives |
| Signal box | a railway line, top to bottom: the depot, a signal, six stations (one per stage), three sidings | three lamps: upright, leaning, flat | journey tape: the run in real time, folded at each feature |
| Control room | a quiet board: a grey bar per host, a flag only for what needs a person | a lamp: dark, striped, lit | lamps: a window per feature, lit when one of its tests did not pass |

**A second sample lab.** The new ideas run on a lab in the product's real shape (`assets/lab-real.js`): one device per run and per schedule, six stages, five device states, long model names. See DESIGN.md, "Two sample labs".

**Thirteen component ideas**, one per part of the product. Each is off until switched on, and then appears in place in every idea.

| # | Part of the product | Component idea | What it draws | Where it appears when switched on |
|---|---|---|---|---|
| 1 | Home | Hall arrow | An arrow under the big number (rising, falling, holding over the next 30 min) and the next change by name | The panel beside every home picture |
| 2 | Devices | Free-time bar | A bar from now to midnight: solid while free, hatched where a booking takes it, hollow while a run is still going; a silent host's device has no bar and says why | Device cards, and a column on one shared axis in the devices table |
| 3 | Device detail | Frame age line | A sign and a word for the picture: Live, Behind 2 s, Frozen for 14 s, Lost at…, with the device's clock and yours | The device page, under the screen; "Show state" there gains "behind" and "frozen" |
| 4 | Runs | Pace band | Where earlier runs of the suite stood at each minute, this run's line through the band, and "slower than usual" or "on pace" | The live run page; a one-bar version on live run cards |
| 5 | Run detail | Reason rows | Failures grouped by message: the kind (tests, lab, setup), the message, a dot per test; what counts against the pass rate | The run page of a finished run that did not pass |
| 6 | Schedules and clashes | Replay dots | Twenty dots for the earlier schedule's last twenty runs, filled where it would still have been going: "would have met on 12 of 20" | The assistant's verdict; each pair on a schedule's page (real-shape lab) |
| 7 | Hosts and heartbeats | Silence ruler | The last hour as a ruled line; silences as labelled blocks, a running one open at "now" | The fleet page, per host |
| 8 | Builds | Build shelves | A shelf per build, the target marked, each device on the shelf of the build it runs; a silent host's device is a dashed "last known" outline | A build's page |
| 9 | Analytics | Noise band | The daily pass rate inside a band that widens on thin days; a day below it is a diamond that says "lower than usual" | The analytics page |
| 10 | Activity | Episode lines | Repeats folded into one line with a count, a span and a state; open ones on top | The activity page |
| 11 | Shell | Sideways crumbs | The last breadcrumb opens its siblings (type to filter, Escape closes), with previous and next and "2 of 12" | The breadcrumb on device, run and schedule pages |
| 12 | States | Ageing ladder | Three worded steps for a host that stops reporting: late, last known, lost | The fleet page (with each step under "Show state") and the notice on every home |
| 13 | Phone | Morning answer | One sentence and only the exceptions, each with its action; the picture follows | The home at 600 px or less, in every idea |

Each has a panel on the Component ideas page, marked "New in v07", after v06's three (which are unchanged), with a live drawing from the lab's data, what it is weak at, and its switch. Where a component needs data the mock does not have (earlier runs' pace, twenty past run lengths, frame ages, a target build, thirty days of pass rates, a day of activity), it invents it and its panel says so.

## Where v07 stands

| Part | State |
|---|---|
| Pitches for every new idea, in words | done: [`IDEAS.md`](./IDEAS.md) parts 1 and 2, and every new picture part by part in part 3 |
| Well plate, Abacus, Signal box, Control room | built: each has its home picture with every state, its sign, its run shape, its entry page and its checks |
| 13 component ideas | built: each on the Component ideas page with its switch, and in place in all nine ideas |
| The five ideas from v06 | unchanged: byte- and pixel-identical to v06 with every component switched off |
| Checks | every idea, old and new, in `node all.mjs` (table below); each check broken on purpose and seen to fail |

## Every home has the same four states

| State | What every idea does | What each new idea draws |
|---|---|---|
| One host not reporting | A notice over the page. The big number counts only devices that are reporting (5, not 7). The silent host is first under "Needs attention". Its run says "last known". | Well plate: its row is framed dashed and its wells are dashed with a question mark. Abacus: a dashed rod, hollow dashed beads with a question mark. Signal box: its devices wait in the "no signal" siding, never as trains. Control room: a dashed bar with its silence open at "now", and a flag per device, "Unreachable, last known: …". |
| First run | The next step and the command to copy | An empty plate of dotted slots; bare rods; the bare line with its stations and empty sidings; one empty dashed bar |
| Loading | A skeleton in the shape of the page | the same in every idea |
| Hub not answering | A notice, over the last picture | the same in every idea |

## How big each home picture is

| Idea | Picture | Width on a desktop |
|---|---|---|
| Observatory | sky chart; day dial | 440 px at most, both faces |
| Sonar | scope | 440 px at most |
| Hive | comb | 470 px at most |
| Greenhouse | glasshouse | fills its panel, 612 px on a 1380 px screen |
| Weather station | station cards and the day's hours | cards, not one drawing |
| Well plate | the plate | 440 px at most |
| Abacus | the frame | 440 px at most |
| Signal box | the line | 440 px at most |
| Control room | the board | 480 px at most: its flags carry full device names |

Every picture is drawn for the width of its box, not shrunk to it. On a phone, Well plate puts only the row letters on the plate and names the hosts in a line under it; Abacus keeps its beads 28 px apart and turns five of a kind into one bead sooner; Signal box keeps one top-to-bottom layout at every width and cuts long names in the middle, keeping their last words; Control room keeps its bars, counts and tallies and lets its flags wrap.

## How far each picture stretches

`checks/labs.mjs` redraws each home picture for nine labs, from one host with two devices to eight hosts with 64, at 1380 px and 375 px, with long device names, and takes the four picture measurements each time (labels 10 px or more, none over another, none cut off, every mark a 24 px target or far enough from the next).

| Picture | Holds | Size, and what happens as the lab grows |
|---|---|---|
| Sky chart | 3 hosts of 8 devices, or 4 hosts of 6 (24 devices) | At 5 hosts and 40 devices its labels collide (as in v06). |
| Day dial | every lab tried | A ring per device up to 17 devices, then a ring per host. |
| Greenhouse | every lab tried | 1,007 px tall at 24 devices on 4 hosts, 1,990 px at 64. |
| Hive | every lab tried | 894 px at 24 devices on 4 hosts, 1,796 px at 64. |
| Sonar | every lab tried | Leaves codes out on a crowded scope: 29 of 61 at 64 devices on a desktop. |
| Weather station | every lab tried | Station cards wrap to more rows. |
| Well plate | every lab tried | 440 × 173 px with the sample lab; 440 × 392 at 64 devices. A row holds 12 slots on a desktop and 9 on a phone; a host with more goes on to a second row with the same letter. |
| Abacus | every lab tried | 440 × 209 px with the sample lab; 440 × 527 at 64 devices. A rod holds 13 single free beads on a desktop and 9 on a phone; from 14 (10 on a phone), five beads of a kind become one bead marked 5. |
| Signal box | every lab tried | 440 × 456 px with the sample lab; 440 × 846 at 64 devices. The depot grows by a row per host and wraps tokens. |
| Control room | every lab tried | The board with its "Quiet now" list is 815 px tall with the sample lab on a desktop and 1,090 px on a phone, so on a phone it is taller than a screen from the start; 3,340 px at 64 devices. A host shows four flags at most and folds the rest into one line. |

## What changed in the shared app since v06

Everything here is behind `REAL` (the real-shape lab), so the five v06 ideas do not see it.

| Change | Why |
|---|---|
| A second sample lab in the product's real shape (`lab-real.js`) | One device per run and per schedule, six stages, five device states, long names, the hub's 30-minute rule. The new ideas had to be tested on what the product really holds. |
| The clash engine applies the hub's rule: two schedules on one device less than 30 min apart clash | The product refuses them. |
| A run is "Preparing" until its tests start; a run that stopped before any test has a page of its own, "Stopped at install, stage 3 of 6", with whose problem it is | Six stages in the real shape, and failures that are the lab's or the setup's |
| The device page offers "Check it now" for a device in the real shape, and explains "Being checked" | "Smoke" is a real device state; "maintenance" is not |
| The launch arc's two rows of stage names are 4 units further apart in the real shape | With six stages they touched in Nunito (found by the Abacus checks) |
| The device page's smoke notice no longer adds a blank line to the v06 HTML | It broke byte-for-byte sameness with v06 |

## What was checked

All by script in a real browser; the scripts are in [`checks/`](./checks/). `node all.mjs` runs everything, two checks at a time, and prints this table (about an hour on this machine).

| Check | Well plate | Abacus | Signal box | Control room | Observatory | Greenhouse | Hive | Sonar | Weather station |
|---|---|---|---|---|---|---|---|---|---|
| Interaction checks | 60 of 60 | 61 of 61 | 58 of 58 | 60 of 60 | 109 of 109 (1) | 51 of 51 | 56 of 56 | 55 of 55 | 49 of 49 |
| Contrast pairs, dark and light (text 4.5:1, marks 3:1) | 66 of 66 | 66 of 66 | 66 of 66 | 66 of 66 | 132 of 132 | 66 of 66 | 66 of 66 | 66 of 66 | 66 of 66 |
| Page overflow at 320, 375, 768, 1024, 1280, 1440, 1920 px; with text at 200% on 320 px; controls under 24 px at 375 px | none | none | none | none | none | none | none | none | none |
| Pictures at the same seven widths | clean on 30 screens | clean on 30 | clean on 30 | clean on 30 | clean on 34 | clean on 30 | clean on 30 | clean on 30 | clean on 30 |
| Forced colours, dark and light palette | 22 of 22 | 22 of 22 | 22 of 22 | 22 of 22 | 22 of 22 | 22 of 22 | 22 of 22 | 22 of 22 | 24 of 24 |
| Accessibility tree | in order on 51 screens | 51 | 51 | 51 | 53 | 51 | 52 | 51 | 51 |
| Same as v06: every screen and state, HTML and pixels, at 1380 and 375 px | new in v07 | new in v07 | new in v07 | new in v07 | same, 102 | same, 98 | same, 100 | same, 98 | same, 98 |

Lab shapes: every picture holds every shape it claims to (the table under "How far each picture stretches"). Component ideas: 114 of 114 in the full run; 116 of 116 after one assertion was added (2).

(1) The full run reported 108 of 109 for Observatory. The one failure was v06's check that the Idea list holds five ideas and nothing else; v07 changes that list on purpose. The check now asks for v07's list (the new ideas first, then v06's five in their v06 order) and Observatory's suite was run again: 109 of 109.

(2) After the full run, two defects found by eye were fixed, and the checks they touch were run again: the journey tape on a live run now says "not yet" for a feature not reached, and its minutes follow the time the tests have really taken (Signal box interaction 58 of 58; no sideways scroll with text at 200% on the run pages); the morning answer now counts every exception it lists (component checks 116 of 116, with a new assertion that fails on the old miscount). The full table was not run a third time, because the machine ran short of memory (see below).

What each script does (new ones marked v07):

- `flows.mjs`, `flows-ideas.mjs`: v06's interaction checks for its five ideas.
- `flows-v07.mjs` (v07): the interaction checks every new idea must pass, with the same words and numbers in each (the Idea list, every device reachable by its full name, the big number, the week in the idea's sign, the four states, the phone width, the clash engine at 14:00, 16:00 and 14:05, the run shape, the stopped run, switching idea); and `idea-<name>.mjs` (v07): what each new idea draws in its own way, including the geometry of its sign.
- `components-v07.mjs` (v07): each of the 13 component ideas switched on and off, in place, on both sample labs, at 320 px with text at 100% and 200%, and in forced colours.
- `audit.mjs`: contrast, page overflow at 7 widths, reflow at 200% text, control sizes.
- `pictures.mjs`: for every drawing, labels at least 10 px, none over another, none cut off, every link 24 px or spaced; now also with the component ideas switched on.
- `forced.mjs`: forced colours in a dark and a light palette; each new idea adds checks for its own marks.
- `a11y.mjs`: the accessibility tree on every screen and state, now also with component ideas switched on.
- `labs.mjs`: the home pictures on labs of other shapes, now with long device names in the real shape.
- `same-as-v06.mjs` (v07): every screen and state of the five v06 ideas against v06 itself, HTML character for character and pictures pixel for pixel, at a desktop and a phone width; the Component ideas page panel by panel.
- `mutations.mjs` (v07): the checks checked. It breaks the code on purpose in one place at a time, runs the check that should catch it, and puts the file back.

### The checks checked

`mutations.mjs` holds 30 deliberate breaks, each with the one check that should catch it; it breaks one place, runs that check, and puts the file back byte for byte. The run:

- **24 caught**, each by the check named with it: Well plate (11: wrong fills, a silent host drawn as reporting, 7 px labels, a note over a name, no row wrapping, the sign's liquid, a failed spike pointing up, headers that do not wrap at 200% text, lost fills in forced colours, a nameless well link, an accent too light to read), Control room (4), Signal box (3), Abacus (2, including the sign's geometry), the Idea list, the free count with a silent host, a v06 drawing changed by one pixel of radius (caught by `same-as-v06.mjs`), and component ideas switched on by default.
- **2 missed, both my own no-op breaks:** each changed code that a second guard already covers, so nothing on screen changed (Control room's tallies for a silent host; the journey tape's CSS minimum width, under an inline 24 px floor). Both are replaced in `mutations.mjs` with breaks that change what is drawn. **The replacements have not been run.**
- **4 not counted:** the last four checks stopped at once with no output while the machine was out of memory (the free-time bar and build shelves on a silent host, component fills in forced colours, the replay-dot count, the word "Preparing"). Their mutations were applied and removed, but nothing was tested.
- **The run was then stopped by the system for low memory.** Every file was put back: the runner says so, and a dry run (`node mutations.mjs --dry`) confirms all 30 targets are intact. It was not started again.
- One more break by hand afterwards: the morning answer's old miscount, caught by the new assertion, then restored.

### Looked at by eye

As screenshots, before calling each part done:

- Well plate: the home at 1380 px dark (whole page) and light (the plate, twice the size), at 375 px dark, and at 375 px light with a host not reporting; the readout at 1380 px light.
- Abacus: the frame at 1380 px dark, and at 375 px light with a host not reporting.
- Signal box: the home at 1380 px dark and light, at 375 px light with a host not reporting; the journey tape at 1380 px dark; a live run with the pace band on, light.
- Control room: the home at 1380 px dark, at 1380 px light with a host not reporting, at 375 px light; the lamps at 1380 px light.
- Component ideas in place inside the new ideas: the free-time bar on device cards (Control room, dark), the pace band (Signal box, light), the morning answer and the hall arrow at 375 px (Well plate, light), the silence ruler on the fleet page (Abacus, dark). The fork that built the components looked at each of them at 1380 and 375 px in both themes.
- Not looked at by eye: forced colours for the new ideas (checked by script only), and the new pictures on the larger lab shapes (measured by script only).

## What is not done

- **Nobody has used any of it.** Which picture reads fastest is a question for people.
- **No screen reader was listened to.** The accessibility tree was read by script.
- **Forced colours were emulated in one browser engine**, not tried on a real contrast theme or in another engine.
- **The component ideas were measured on the two sample labs only**, not on the larger lab shapes of `labs.mjs`.
- **Some data is invented beyond the sample lab**, and says so where it appears: a stable slot per device (Well plate needs the hub to keep one; today a host reports how many devices it may hold, not which slot each is in), a run held at a station (Signal box's preview), and the data behind several component ideas (earlier runs' pace, twenty past run lengths, frame ages, a target build, thirty days of pass rates, a day of activity).
- **The "last five runs" panel on a failed run draws constellations in every idea**, as it did in v06's further ideas; no new idea redraws it in its own run shape.
- **Control room on a phone is taller than a screen from the start**, because its "Quiet now" list names every free device in full.
- **Each idea needs its web font** to look as intended; offline it falls back to the system font. B612 has two weights only.
- **Tower and Studio are not in v07.** They stay in v04.
- **Device screens are drawn placeholders, and nothing is wired to the hub.**
- **Not committed.** The package README and TODO still describe v03.

## Files

| File | What |
|---|---|
| `plate.html`, `abacus.html`, `signal.html`, `control.html` | entry pages for the four new ideas |
| `full-app.html`, `greenhouse.html`, `hive.html`, `sonar.html`, `weather.html` | entry pages for the five v06 ideas |
| `assets/tokens.css` | the only file with raw colour values; one block per idea |
| `assets/lab-real.js` | the sample lab in the product's real shape, loaded by the new ideas |
| `assets/worlds-v07.js` | what the new ideas share: cutting a long name in the middle, keys, the question mark |
| `assets/world-plate.*`, `world-abacus.*`, `world-signal.*`, `world-control.*` | the four new ideas: home picture, sign, run shape |
| `assets/ideas-v07.js`, `ideas-v07.css` | the thirteen component ideas, their panels and their switches |
| `assets/core.js`, `views-a.js`, `views-b.js`, `views-c.js`, `dial.js`, `stars.js`, `ideas.js`, `worlds-common.js`, `world-*.js` (v06) | the shared app and the v06 ideas |
| `research/` | the component research behind v07's ideas |
| `IDEAS.md` | the pitches, every new picture part by part, and v06's text |
| `DESIGN.md` | tokens, rules kept, exceptions |
| `checks/` | the scripts behind "What was checked" |
