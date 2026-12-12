# v07 ideas: the new pitches, then the ideas kept from v06

v07 keeps every idea of v06, working exactly as it did, and adds new ones. This file has four parts:

1. **New whole-app ideas.** Four of them. Each is pitched in words: its one home picture, its sign for Clear, Tail risk and Clash, the shape it draws a run in, its colours and font, why it is useful, what it costs, when it fails, and the research finding it comes from.
2. **New component ideas.** Thirteen of them, one per part of the product. Each can be switched on inside any whole-app idea, old or new.
3. **Every new picture, part by part.** Filled in as each idea is built.
4. **From v06.** The v06 text, unchanged: each sketch against the build, and every v06 picture part by part.

All data is invented. The words for states are the product's own in every idea. The research behind each pitch is in [`research/`](./research/); a pitch names the file and the finding.

## Why these four

A home picture can spend position once. The seven ideas so far spent it on the host (the sky chart, the glasshouse, the comb, the weather cards), on clock time (the dial) or on urgency (sonar). The home research ([`research/01-home-overview.md`](./research/01-home-overview.md)) lists what nobody had tried: position as the device's place on its host, position as its state, position as the stage of its run, and a picture that stays quiet unless something is wrong. Each new idea takes one of those four.

| Idea | Position on the home picture means | Sign for Clear / Tail risk / Clash | Shape of a run |
|---|---|---|---|
| Well plate | where the device is plugged in: host row, slot column | a filling tube and its mark | a readout: a spike up per passed test, down per failed one |
| Abacus | what the device is doing: free beads left, busy beads right | two beads on a rod | a rod per feature: passed beads slide left in fives |
| Signal box | how far its run has got: depot, six stations, sidings | three lamps in a row, at an angle, or upright | a journey tape: the run in real time, folded at each feature |
| Control room | nothing, until something needs you | a lamp: dark, striped, lit | a lamp panel: a window per feature, dark when it passed |

All four run on a sample lab in the product's real shape (`assets/lab-real.js`): a run and a schedule each have one device, a run has six stages, a device is free, being checked, in use, offline or unreachable, and devices have long model names, several of them alike. The five ideas from v06 keep v06's sample lab, so they draw exactly what they drew in v06.

## 1. New whole-app ideas

### Well plate

**The one picture.** A sample plate seen from above. Each host is a lettered row (A host-north, B host-west, C host-east). Each column is a slot on that host, numbered from 1 to as many devices as the host may hold. Each device is a well at its slot, so it has a short address that never changes: B4. A free well is an empty ring in the accent; a well being checked has a ring inside it; a busy well is filled; an offline well is crossed; a slot with nothing plugged in is a faint dotted circle, so the room left on each host is in the picture. The number of free devices sits in the corner where the row letters meet the column numbers. Under the plate, an index by address gives each well its full name.

**Sign.** A tube and a mark. The earlier run is the liquid in the tube; the mark across the tube is when the later run starts. Clear: the liquid stops below the mark. Tail risk: the liquid stops below it, but a hollow cap (a slow day) reaches over it. Clash: the liquid itself is over the mark. Seven tubes in the week strip read as a small bar chart of the week.

**Shape of a run.** A readout, one line per feature, in run order. A passed test is a spike up, as tall as it took; a failed test is a spike down, with its number; a test that could not run is a hollow diamond on the line; a skipped test is a gap in the line. Up or down says the result without colour.

**Colours and font.** Bench graphite, lab white, cobalt. One font: Atkinson Hyperlegible Next, made so that B and 8, I and 1, O and 0 cannot be mistaken, which matters for addresses like B8. Calm, exact, clinical.

**Why it is useful.** Every device keeps one place, so the eye learns the plate: the phone that is always busy is always at A1. The address is short enough to say across a room and to write on a sticker on the phone itself. Free, busy and broken differ in fill, not only colour, so the plate reads in black ink and in a contrast theme. Empty slots show at once which host can take another phone.

**What it costs.** The hub must give each device a stable slot on its host. Today a host reports how many devices it may hold, but not which slot each one is in; the slot would be the order the device was first registered, kept when it is unplugged. Names are not on the plate; they are in the index under it and in each well's sentence.

**When it fails.** It says nothing about time: not when a free device will be taken, nor when a busy one frees. Hosts that hold very different numbers of devices leave a ragged plate. A host with more slots than fit across the box wraps onto a second row with the same letter.

**From the research.** Port tray, the first of the three strongest home candidates (research 01: fixed places scale, as on annunciator panels, bed boards and seat maps; five states should differ in fill class; a grid takes arrow keys and one tab stop). The sign is the "load line" of research 04 (an upright gauge crossed by the later start; seven make a week chart). The run shape is "win-loss rows", the strongest run-shape candidate of research 03 (direction needs no colour; position is read best).

### Abacus

**The one picture.** A counting frame. Each host is a rod and each device a bead. Free beads rest on the left, in groups of five, so the free count is seen rather than read. Beads being checked stand in the middle with a ring. Busy beads are pushed to the right. An offline bead hangs below its rod, crossed. Because every rod starts at the same left edge, the host with most free devices has the longest run of beads on the left. The number of free devices heads the frame on the left. When a host has more beads than its rod can hold apart, five beads of one kind become one large bead marked 5, as on a real abacus.

**Sign.** Two beads on a short rod. Clear: a gap between them. Tail risk: they touch. Clash: there is no room, and the second bead is knocked off the rod and sits over the first.

**Shape of a run.** A rod per feature. Passed tests slide left in fives; failed tests and tests that could not run are pushed right, each with its number; skipped tests hang below the rod. "8 left, 2 right" is the feature's result, counted at a glance.

**Colours and font.** Aubergine, bone, turquoise. One font: Nunito, whose rounded ends echo the beads. Tactile, calm, a little playful.

**Why it is useful.** Position and length on a shared baseline are what people judge best, and up to four or five things are counted without counting. "Can I run something now" becomes the length of the left-hand beads, on every rod at once, with no number to read.

**What it costs.** A bead moves when its device changes state, so no device has a fixed place; people who look for "their" phone by place lose it. Names are only on focus and in the list under the frame.

**When it fails.** It says nothing about time. A lab where almost everything is busy pushes every bead right and the left side is empty: that is the right answer, but it looks alike for every host. Beyond about fifteen beads of one kind on a rod, fives become one bead each and the count is read, not seen.

**From the research.** Counting frame, the second of the three strongest home candidates (research 01: position and length are judged best; "four at a glance", equal small clusters restore counting speed, as tallies and bead frames do; no colour needed). The run shape counts in fives for the same reason. The sign is a position judgement on one lane, which research 04 found reads better than area or angle.

### Signal box

**The one picture.** A railway line drawn as a run's life. On the left, the depot: one siding per host, with that host's free devices parked on it in fives, and the free count on the depot. Then six stations along the main line: pull, cache, install, preflight, tests, collect. A device that is running sits at the station its run has reached, as a train marked with its host's letter and how far it is ("tests 12/40"). A run that has been at one station much longer than usual is held, drawn with a heavy outline and "held 6 min". A queued run waits at the depot signal. Below the line, three sidings: being checked, out of service (offline) and no signal (host not reporting). On a phone the line stands upright.

**Sign.** Three lamps in a row, like a railway position-light signal. Clear: the lamps stand upright. Tail risk: they lean at 45 degrees. Clash: they lie flat. Their arrangement, not their colour, says the state, so it reads the same in a contrast theme and to people who do not see red and green apart.

**Shape of a run.** A journey tape: the run in real time. The first five stages are short stretches at a readable width; the tests stage is the long one, and the tape folds at each feature, so each feature is a line. On each line a test is a block as long as it took, at the time it ran. A failed test carries a flat signal and its number above its block; a test that could not run is hatched; a skipped one is a dashed gap. A failure that came with others at the same minute shows as a bunch on the tape: one outage, not five bugs.

**Colours and font.** Maroon, enamel cream, signal yellow. One font: Overpass, a signage face. Heritage railway: firm, legible, a little proud.

**Why it is useful.** It is the only home that says where every run is in its life: which runs are stuck at install, which are nearly done, what waits for a device. A run held at a station stands out by its outline. The sidings keep "being checked", "out of service" and "we cannot see it" apart.

**What it costs.** Hosts are only in the depot and in the letter on each train, so "what is wrong with host-west" is read from the letters. "Held" needs a usual time per stage, from the run history.

**When it fails.** In a quiet lab the six stations are empty and the picture is mostly track; it then says one true thing, "nothing is running", with a lot of ink. Forty runs at once make queues of trains at the tests station. The depot grows with the number of free devices.

**From the research.** Stage lanes (research 01: position as stage, as on a kitchen ticket rail or a dispatch board; the unreachable pen stands apart). The sign is the position-light signal of research 07 (arrangement, not colour; same by day and night) and the signal arm of research 04. The run shape is the folded tape of research 03 (a cut axis misleads unless the number is printed; failures bunched in time expose one outage).

### Control room

**The one picture.** A quiet board. Each host is a plain grey bar: its name, "4 of 5 free", and the last hour as a thin line on which only silences are drawn. A free device or one being checked is a tally mark on its bar, counted in fives. Only what needs a person is drawn as a flag hanging under the bar, with its sign, its state word and the device's full name: a device offline, a device whose host has gone quiet, a run in progress, a free device that is needed within the hour. When nothing is wrong the board is grey bars and tallies, and says so: "All quiet".

**Sign.** A lamp, like a window on an alarm panel. Clear: the lamp is dark. Tail risk: it is striped. Clash: it is lit, with a heavy frame. Dark, striped and lit differ in fill, so they survive the loss of colour.

**Shape of a run.** A lamp panel: a window per feature. A feature that passed is a dark window with its count ("10"). A feature with a failure is lit, with "2 of 10 failed" and the failed tests' numbers inside it. Each window holds a small mark per test, which opens the test. A run that passed is a panel of dark windows: nothing to read.

**Colours and font.** Graphite, pale grey, magenta. One font: B612, drawn for cockpit screens. Magenta is the colour a cockpit uses for the target you set; here it marks the one thing you act on. Quiet, technical, grown-up.

**Why it is useful.** It is the only home that carries full device names, because it draws only the few devices that need them. In a simulator study, operators caught trouble before any alarm in five cases of ten on grey overview screens, and in one of ten on colourful ones. A grey board makes the one lit flag impossible to miss.

**What it costs.** "Which free device should I take?" needs the list under the board, because free devices are tallies, not names. Someone must decide what counts as needing a person; the study uses: offline, host silent, running, needed within the hour.

**When it fails.** Quiet can look like "not reporting". The board says "All quiet" in words, and a silent host is drawn dashed, so the two never look alike. Forty runs at once pile flags under the bars; past four flags a host folds the rest into one line, "and 6 more: in use".

**From the research.** Quiet board, the third of the three strongest home candidates (research 01: normal looks boring; labels by priority; ten names fit, sixty-four do not; an alarm must need action). The sign is the annunciator tile of research 07 (grey until abnormal). The run shape is the line score of research 03 (screen-reader users trusted tables; quiet until abnormal). The silences on each bar are the silence ruler of research 05.

## 2. New component ideas

Each is a new way to draw one part of the product. Each has a switch on the "Component ideas" page and, switched on, appears in place in every idea, old and new. Each names the research finding it comes from.

| # | Part of the product | Idea | The picture, in one line |
|---|---|---|---|
| 1 | Home | Hall arrow | The big number gets an arrow (rising, falling, holding) and one line naming the next change: "8 at 10:25: Android tablet 11 inch Wi-Fi should pass its check". |
| 2 | Devices | Free-time bar | On each device card and table row, a bar from now to midnight: solid while the device is free, a notch where its next booking takes it, with the time and the schedule. |
| 3 | Device detail | Frame age line | Under the live picture, never over it: "Live", "Behind 2 s", "Frozen for 14 s" or "Lost at 14:02", from the age of the last frame, with the device's clock beside yours. |
| 4 | Runs | Pace band | On a live run: time across, tests done up. A band shows where earlier runs of this suite stood at each minute; this run's line climbs through it, and below it the run says "slower than usual". |
| 5 | Run detail | Reason rows | Failures listed by reason, not by test: the kind (tests, lab, setup), the message's first line, and a dot per test that hit it. One row of six dots and six rows of one dot are different shapes. |
| 6 | Schedules and clashes | Replay dots | On the verdict: twenty dots for the earlier schedule's last twenty runs, filled where that run would still have been going at the later start: "would have met on 3 of 20". |
| 7 | Hosts and heartbeats | Silence ruler | The last hour as one thin ruled line. Arriving heartbeats draw nothing; each silence is a block as long as it lasted, labelled "4 min"; one still going is open at its end. |
| 8 | Builds | Build shelves | For one app and platform, a shelf per build, newest on top, the build devices should run marked. Each device is a chip on the shelf of the build it runs; one on a silent host is an outline marked "last known". |
| 9 | Analytics | Noise band | The daily pass rate inside a band that is wide on days with few runs and narrow on busy ones. A day outside the band changes shape and says "lower than usual". |
| 10 | Activity | Episode lines | Events that repeat fold into one line with a count, a span and a state: "host-west missed 3 heartbeats, 09:41 to 09:43, back since". Open episodes stay on top. |
| 11 | Shell | Sideways crumbs | The last breadcrumb opens its siblings, each with its sign, and carries previous and next with "3 of 12", so a person can walk a list without going back to it. |
| 12 | States | Ageing ladder | A host that stops reporting ages in three worded steps: late (signs kept, age shown), last known (signs in brackets, not counted as free), lost (its devices fold into one line). |
| 13 | Phone | Morning answer | On a phone, the home opens with one sentence and only the exceptions, each with its one action: "9 of 12 devices fine. 2 need you. host-east silent for 14 min." The picture follows. |

### 1. Hall arrow (home)

- **Why.** A lift hall answers one question with a number, an arrow and one line. "7 free" is true now; whether it is about to become 5 is what decides whether to start a long run. Research 01, pattern 12 and the "Hall indicator" candidate (the same at 2 devices and at 64).
- **Costs.** Run lengths must be trusted; the line names one change, the next one.
- **Fails.** When several changes come within minutes, only the first is named; the arrow then says "falling" and the line says "then 2 more by 13:00".
- **In place.** The lit panel beside every home picture.

### 2. Free-time bar (devices)

- **Why.** Every booking tool the research read gave the free gap as a clock time or a missing button; none drew it. On one axis, the longest gap is the longest bar, and lengths on a shared axis are compared better than figures. Research 02, the first of its three strongest candidates.
- **Costs.** A schedule every 30 minutes makes a comb of notches; the bar then says "taken every 30 min".
- **Fails.** On a silent host no bar is drawn: only "last known". A busy device's bar starts hollow and turns solid where its run usually ends, which is an estimate.
- **In place.** Device cards and the devices table.

### 3. Frame age line (device detail)

- **Why.** A signal can be present while the picture is old. A watcher needs a verdict, not milliseconds, and 1 s and 10 s are the natural steps between "live", "behind" and "frozen". Research 02, strongest candidate 7.
- **Costs.** The capture must send a heartbeat of its own, or a device resting on a still screen looks frozen.
- **Fails.** Clocks out of step; the line then says "device clock 40 s apart".
- **In place.** The device page, under the screen. "Show state" there gains "behind" and "frozen".

### 4. Pace band (runs)

- **Why.** Drawn uncertainty was read better than worded uncertainty, and a rough honest estimate keeps trust. "Slow or stuck?" is the question a live run raises. Research 03, strongest candidate 6.
- **Costs.** Needs three or more earlier runs of the same suite on comparable devices.
- **Fails.** With fewer than three, it says so and draws only this run's line.
- **In place.** The live run page, Overview tab, and each live run card.

### 5. Reason rows (run detail)

- **Why.** Three in four flaky tests failed in clusters; twenty tests failing on one message is one problem, not twenty. Research 03, strongest candidate 9 (with "two piles": a lab or setup problem never counts against the pass rate).
- **Costs.** Messages must be normalised: numbers, ids and times stripped before grouping.
- **Fails.** A vague message merges strangers; a message with an id in it splits one cause into many.
- **In place.** The run page, Overview tab, for a finished run that did not pass.

### 6. Replay dots (schedules and clashes)

- **Why.** In a paid decision task on bus arrivals, dots for past outcomes brought choices to about 97% of the best possible, five points above a single time. "Would have met on 3 of 20" is a count anyone can weigh. Research 04, strongest candidate 11.
- **Costs.** Twenty past runs of the earlier schedule; until ten exist, it says how many it has.
- **Fails.** It replays the past; a suite that just grew is longer than its history.
- **In place.** The verdict banner in the scheduling assistant, and each pair under "Also on this device" on a schedule's page.

### 7. Silence ruler (hosts and heartbeats)

- **Why.** A state band makes a gap's length readable; display guidance keeps normal quiet; a ruled line makes length countable. "2 gaps in the last hour, the longer 6 min, ended 10:14" is its sentence. Research 05, strongest candidate 3. The real host record keeps heartbeats per minute for the last hour, which is exactly what it draws.
- **Costs.** Nothing new: the history is already sent.
- **Fails.** Gaps under a minute vanish at phone width; a host that answers slowly but steadily draws nothing.
- **In place.** The fleet page, on each host. Control room draws its host bars with it.

### 8. Build shelves (builds)

- **Why.** Release tools answer "which version is where" by position; drift needs a declared target; a device whose host is silent must not count as current. Research 05, strongest candidate 11.
- **Costs.** A declared target build per app and platform.
- **Fails.** A long tail of old builds needs folding; sixty-four chips become counts per shelf.
- **In place.** A build's page, for its app and platform.

### 9. Noise band (analytics)

- **Why.** A thin day needs a bigger drop before it means anything; a band that widens on thin days carries the rate, the number of runs and the noise in one mark. Research 06, strongest candidate 1 (control charts, funnel plots).
- **Costs.** Twelve or more days of history.
- **Fails.** One bad build failing many runs on one day looks like noise ending; it is marked with the build.
- **In place.** The pass-rate chart on the analytics page.

### 10. Episode lines (activity)

- **Why.** Forty heartbeats missed is one problem. Alarm practice makes the unit the episode, with a start, an end and a count; open ones stay on top. Research 06, strongest candidate 10.
- **Costs.** Pairing rules: what opens and what closes an episode.
- **Fails.** Bad pairing merges two faults into one line.
- **In place.** The activity page.

### 11. Sideways crumbs (shell)

- **Why.** Recognition beats recall: a sibling menu on a crumb moves sideways without a trip up and down, and "3 of 12" with previous and next walks a review list. Research 07, shell candidate 1.
- **Costs.** The list a person came from must be remembered; a deep link falls back to the whole list.
- **Fails.** Thousands of runs: the menu then lists the nearest twenty and a search.
- **In place.** The breadcrumb on a device, run or schedule page.

### 12. Ageing ladder (states)

- **Why.** Displays that track things which stop reporting show ageing in steps: predicted, then lost. "Late", "last known" and "lost" are three different facts, each with its own words, and only the first may still count a device as free. Research 07, strongest candidate 7.
- **Costs.** Thresholds per host, set from its own reporting interval.
- **Fails.** A host that flaps between steps; it is shown at its worst step for the hour.
- **In place.** The fleet page and the notice on every home. "Show state" on the fleet page gains each step.

### 13. Morning answer (phone)

- **Why.** The daily phone check is "is the lab fine, does anything need me". Overview screens that stay quiet when normal fit that on one screen. Research 07, phone candidate 12.
- **Costs.** Twenty exceptions are a list again; the sentence must carry its age.
- **Fails.** On a wide screen it is not used: the picture is the answer there.
- **In place.** The home page, at phone width, in every idea.

## 3. Every new picture, part by part

Filled in as each idea is built. See the README for which are built.

### Well plate

**Home: the plate** (440 px at most; drawn for the width of its box)

| Part | States |
|---|---|
| Row | One per host, lettered A, B, C in host order. With room, the letter and the host's name; a hot host's row says its worst figure ("RAM 91%") in the danger colour; a silent host's row is framed by a dashed outline and says "not reporting, 14 min". On a phone, only the letter, and a line under the plate names each row. |
| Column | One per slot, numbered from 1. A row has as many slots as its host may hold. A host with more slots than fit across (12 on a desktop, 9 on a phone) goes on to a second row with the same letter, labelled with its slot range. |
| Well | Free: an empty ring in the accent. Being checked: a ring with a ring inside. In use: filled. Offline: a ring crossed in the danger colour. Host not reporting: a dashed grey ring with a question mark, not counted as free. Each is a link whose sentence starts with its address: "B2: iOS phone 15 Plus, available, free until 21:15, then Evening smoke, on host-west". Keyboard focus draws a ring round the well. |
| Empty slot | A faint dotted circle, not a link: the room left on that host. |
| Corner | Where the letters meet the numbers: the number free now, and "free". |
| Index | Under the plate: every well by its address, with its sign, the device's full name and what it is doing ("A1 Android phone 12 Pro Max, Checkout regression, tests 12/40"). It is also the full-size way to each device. |
| Whole picture | First run: an empty plate of three rows of four dotted slots, 0 in the corner, nothing to click. Loading and hub not answering as in every idea. |

**Sign: a tube and a mark.** The earlier run is the liquid; the mark across the tube is when the later run starts. Clear: the liquid (accent) stops below the mark. Tail risk: grey liquid below the mark, and a dashed amber cap (a slow day) over it. Clash: red liquid over the mark. In the week strip the seven tubes read as a small bar chart.

**Run: a readout.** A line per feature, a mark per test in run order, each 24 px wide (a full-size target). Passed: a grey spike up, as tall as the test took. Failed: a red spike down, its number over the line. Could not run: an amber diamond on the line, with its number. Skipped: the line is dashed under it. Running now: an accent ring on the line. Not started: a short faint tick. The open test is outlined in the accent.

### Abacus

**Home: the frame** (440 px at most)

| Part | States |
|---|---|
| Header | The number of free devices on the left, over the free beads; "in use" on the right, over the busy ones. |
| Rod | One per host, every rod starting at the same left edge. Its label is the host's name. A hot host adds its worst figure in red ("RAM 91%"). A host not reporting has a dashed rod and says "not reporting, 14 min". |
| Bead | Free: a ring in the accent, resting left in groups of five. Being checked: a ring with a ring inside, in the open middle. In use: filled, pushed right. Offline: crossed, hanging below its rod on a thread. Host not reporting: grey, dashed, with a question mark, where it last was, and not counted as free. Each bead is a link that says the device's full name and state. |
| Five | When a rod cannot hold its beads 24 px apart, five beads of the most crowded kind become one larger bead marked 5. It is not a link: its words name the five devices, and the list under the frame links to each. A rod of free devices holds 13 single beads on a desktop and 9 on a phone. |
| The rods in words | Under the frame, per host: its devices under Free, Being checked, In use and Offline (or Last known), each a full-size link with its name and what it is doing. |
| Key | Little beads with words, plus "Five of one kind". It gains "Unreachable: host not reporting, last known" when a host is silent. |
| Whole picture | First run: an empty frame with three bare rods and "0 free". Loading and hub not answering are as in every idea. |
| On a phone | The same frame at full width. Beads keep a 28 px pitch (24 at the least), so fives start sooner. |

**Sign: two beads on a short rod.** Clear: a gap between them. Tail risk: they touch, and the second is hollow and dashed. Clash: the second bead is knocked off the rod and sits over the first.

**Run: bead rods.** A rod per feature. Passed tests slide left in fives. Failed tests (red, numbered) and tests that could not run (an amber diamond, numbered) are pushed right. Skipped tests hang below the rod on a thread. In a live run, the running test is an accent ring in the middle, with faint hollow beads for the tests not started. Each bead is a 24 px button that opens its test. The beads are in the order they are drawn (by result), which is also the keyboard order; run order is in the Scenarios tab.

### Signal box

**Home: the line** (440 px at most; the same layout at every width, read top to bottom like a line diagram)

| Part | States |
|---|---|
| Depot | The number free, then a siding per host, lettered A, B, C: its free devices parked on it as accent tokens in fives, wrapping on to more rows. A hot host says its worst figure; a host not reporting says so and parks nothing. |
| Signal | At the depot exit, a position-light signal: flat (stop) when a run is waiting, upright when none is. Each waiting run is a link: "Search smoke, for A · Android phone 12 Pro Max". |
| Station | One per stage, in order: pull, cache, install, preflight, tests, collect. |
| Train | A running device, at the station its run has reached: its host's letter, its name (cut in the middle when it must be, keeping its last words) and how far it is ("12/40"). A run that has stood at its station far longer than usual is held: a heavy amber outline and "held 6 min" (a preview under "Show state"). Each train is a link to its device with a full sentence. |
| Sidings | Being checked (a ring in a ring), out of service (crossed in red), no signal (grey, dashed, with a question mark). "No signal" holds the devices of a host that has stopped reporting: never counted as free, never drawn as trains, because where their runs are now is not known. Each siding keeps its place and says "none" when empty. |
| In the depot | Under the line: each host's free devices by full name, with how long each stays free. |
| Whole picture | First run: the bare line, its six stations and three empty sidings, 0 free, nothing to click. Loading and hub not answering as in every idea. |

**Sign: three lamps in a round head.** Upright: clear (accent). Leaning at 45 degrees: tail risk (amber). Flat: clash (red). The arrangement, not the colour, carries the state.

**Run: a journey tape.** First the stages before and after the tests, each with how long it took (a skipped stage dashed, the stage running now outlined in the accent, the stage where a run stopped outlined in red). Then the tests stage, folded at each feature: a line per feature, starting with the minute the run reached it ("+6 min", or "not yet" in a live run that has not reached it; in a live run the minutes follow the time the tests have really taken), and on it a block per test, as long as the test took and never narrower than 24 px. Passed: grey. Failed: red, with its number. Could not run: amber hatching, with its number. Skipped: a dashed gap. Running now: an accent outline. Not started: a faint outline.

### Control room

**Home: the board** (480 px at most, because its flags carry full device names)

| Part | States |
|---|---|
| Summary | A lamp and a line: "5 need a look, worst first under each host", lit; or "All quiet: nothing needs a person", dark. |
| Bar | One per host, grey: its name, and "3 of 5 free" at the right. A hot host adds its worst figure in red ("RAM 91%"). A host not reporting: the bar is dashed and says "not reporting, 14 min". The bar is a picture with one sentence for a screen reader: its counts and its silences. |
| Tally | A short accent stroke per free device on the bar, the fifth across the four; a ring per device being checked. Tallies are left out (the count still says it) if they would touch the words. A silent host has none. |
| Silence ruler | Under each bar, the last hour as a thin line, a tick every ten minutes. Arriving heartbeats draw nothing. Each silence is an amber block as long as it lasted, labelled "2 min"; a silence still going (a host not reporting) is a grey dashed block open at "now", labelled with its length. A label that would touch another is left out; the sentence keeps it. |
| Flag | Hangs under its host, for what needs a person only, worst first: Unreachable (host not reporting, with the last known state), Offline (with for how long), Needed at 10:30 (a free device whose next booking is within the hour, with the schedule and its cadence), In use (with the run and how far it is). Sign, word and the device's full name; the detail under it. Each is a full-size link. Past four flags, the rest fold into one line ("and 6 more: in use"). |
| Quiet now | Under the board: the devices that are free or being checked, by host, each a full-size link with its full name and how long it stays free. |
| Whole picture | First run: one empty dashed bar, "No host has reported yet", and a dark lamp. Loading and hub not answering as in every idea. |

**Sign: a lamp.** Clear: a dark window. Tail risk: a window striped in amber. Clash: a lit red window with a heavy frame.

**Run: lamps.** A window per feature. Dark when every test passed ("6 passed"); lit, with a heavier red frame and a tint, when one did not ("2 of 10 did not pass"). Inside, a 24 px mark per test: a small grey square when passed, a red mark with its number when failed, an amber striped mark with its number when it could not run, a dashed outline when skipped, an accent ring when running, a faint dot when not started.

## 4. From v06

The v06 text, unchanged except that its headings sit one level lower. "In v06" means: in v06, and the same in v07.

### 1. Each sketch against the build

#### Sketch 1: the dial

| In the sketch | In v06 |
|---|---|
| Each ring is one device; the inner ring is Android 07 | Observatory home, "The day as a dial". Rings run inner to outer by host. |
| The circle is the day | Midnight at the top, 24 hours clockwise, a label every three hours. |
| A run that happened | A solid arc. Failed is red; could not run is amber and dashed. |
| Running, up to the hand | An accent arc that ends at the hand, then a dashed arc for the time it still needs. |
| Scheduled, at its slow-day length | A light arc for the usual length, then its slow-day tail, dashed. |
| Two bookings on one ring = clash | Red on the ring, and a small eclipse on the rim at that time. |
| The hand, "now 10:24" | The hand, with the time beside its end. |
| "7 free" in the middle | The hub. On another day it shows the day and "planned". |
| "Past about 20 devices a ring would have to be a host" | "A ring per host". It is chosen for you when the dial has under about 420 px, and past 17 devices: drawn at 440 px, that is where rings get too close to read. |
| Drawn small, beside its key | 440 px at most, the size of the v04 sky chart. |

#### Sketch 2: eclipse

| In the sketch | In v06 |
|---|---|
| Clear, tail risk, clash: discs apart, touching, overlapping | The sign in every list, on the day picker, the week strips and the verdict banner. |
| The bigger the overlap, the longer the clash | On the verdict banner the discs overlap in proportion to the worst overlap. |
| "3 of 6 devices clash on 2 of 7 days" | The verdict banner's headline, with the count under the sign. |
| "Worst: Friday 14:00. Android 07 is still busy…" | The line under the headline. |
| "Show fixes" | The link on the banner. |
| The week as seven small eclipses | Under the banner, and under every home picture. |

#### Sketch 3: constellations

| In the sketch | In v06 |
|---|---|
| A star per scenario, a constellation per feature, joined in run order | Observatory's run page. Each constellation has its name and its count. |
| Bigger star = slower | Star size is the scenario's duration. "Bars" is one click away for comparing durations. |
| Red = failed: click for its log line | A failed star is red with its number. Clicking opens the scenario, which links to its log line. |
| Could not run, skipped | An amber diamond with its number; a dashed ring. |
| Night after night: a star that keeps changing colour is a flaky test | "The same sky, the last five runs" on the Overview tab, with a sentence naming the test. |

#### Sketch 4: greenhouse

| In the sketch | In v06 |
|---|---|
| Seen from above: a bench is a host, a plant is a device | The Greenhouse home. |
| A flower opens as its run goes; "12/40" under it | Eight petals; the share that is solid is the share done. The count is under the plant. |
| Free and healthy | Six green leaves round a pot, and how long it stays free. |
| Wilted = offline | A dashed red pot with a cross and fallen stems. |
| Striped = maintenance | A striped amber pot. |
| "A clash? Two stems, one pot" | The sign: one seedling, two leaning together, two crossing. |
| not in the sketch | Drooping leaves for a device whose app is a build behind; a hot host's bench says "too warm"; seed trays for a run. |

#### Sketch 5: hive

| In the sketch | In v06 |
|---|---|
| A cell per device, a frame per host | The Hive home. A frame is a top bar with its comb hanging from it. |
| A cell fills as the run goes | A honey fill with a line at its level, and the count in the cell. |
| Dashed = offline | A dashed red cell with a cross. |
| Striped = maintenance | A striped amber cell. |
| The same picture at 100 devices | "A large lab (100 devices)" in "Show state", and a row of small cells in the key. |
| Clash: two runs, one cell | The sign: a cell, a cell with a seam, a cell split in two with a crack. |

#### Sketch 6: sonar

| In the sketch | In v06 |
|---|---|
| Closer to the centre means needed sooner | Four bands: in use, within 4 h, later today, not today. A device is placed by when it is next needed, whatever state it is in. |
| The sweep is the hub asking "are you there?" | The sweep moves one sector each time a host answers. It never turns on a timer. |
| Blips fade after the sweep | A host's devices are bright when it has just answered, then dim. The dimmest still reaches 3:1. |
| "I08 ?" | An offline device is a hollow dashed blip with a question mark. If it is booked at 14:00 it sits in the "within 4 h" band: that is the device to worry about. |
| A sector per host | Dashed spokes, with the host's name running round the bezel. |
| Clash: two echoes on one spot | The sign: one echo, two side by side, two on one spot. |

#### Sketch 7: weather station

| In the sketch | In v06 |
|---|---|
| "Conditions: good for Android, tight for iOS" | The lit panel's sentence, with the counts. |
| A host's weather: calm, light load, "RAM 91%" | Sun, cloud or storm from the host's load, with the numbers and the trend. |
| The week as sun, cloud, storm | The week strip. |
| "clash 14:00" under the day | The week strip under every home picture says when, in every idea. |
| "A storm on Friday at 14:00 is the clash" | The sentence under the week strip, and a storm over that hour when Friday is picked. |
| not in the sketch | The day hour by hour as cloud cover; a storm flag over each failed scenario of a run. |

#### The three small ones

| In the sketch | In v06 |
|---|---|
| Launch pad: an arc with pull, install, run, report | "Launch arc" on the Component ideas page; with its switch on, on live run cards and the run page. |
| Loom: threads, "a failed run" | "Loom"; with its switch on, on every schedule's page, with a sentence beside it. Each knot is on the thread of the device that failed. |
| Stone garden: "ripples cross = clash" | "Ripples"; with its switch on, on the verdict banner. It draws one stone's two ripples and the second stone, because that is how the engine judges. |

### 2. Every picture, part by part

#### Observatory

**Home, "Right now": the sky chart** (from v04, 440 px at most)

| Part | States |
|---|---|
| Ring | One per host. A host at 90% or more of CPU, RAM or disk has a dashed amber ring and its RAM in its name. |
| Node | Available: a solid dot. In use: a ring with an arc for the run's progress. Offline: a dashed red circle with a cross. Maintenance: an amber diamond. Host not reporting: a hollow grey dashed dot, and the host's name says "not reporting". |
| Label | The device's code under its node. |
| Hub | The number of free devices. |
| Whole picture | First run: three empty rings and 0. Loading: skeleton. Hub not answering: the last picture, under a red notice. |
| On a phone | The same drawing; labels are drawn larger and each node keeps a 24 px target. |

**Home, "The day as a dial"** (the same size)

| Part | States |
|---|---|
| Ring | One per device, in bands by host; or one per host. Under about 420 px, and past 17 devices, it is always one per host. |
| Arc | Passed, failed, could not run, running (to the hand), still to run (dashed), scheduled (usual length, then slow-day tail). |
| Overlap | Clash: red on the ring. Tail risk: amber, dashed. Each also has a small eclipse on the rim, which links to the assistant. |
| Hand | Today only. A node per device on it, or a free count per host. With five hosts or more the counts would touch, so they are left off; the chips under the dial still list every device. |
| Hub | Free now; or the day and "planned"; or 0. |
| On the hand now | Under the dial: every device as a chip, by host, in ring order. It names the rings and is the full-size way to a device. |
| Other days | Planned runs only, no hand, "Back to today". |

**Sign: the eclipse.** Clear: two discs apart. Tail risk: touching, with an amber dot. Clash: overlapping, the overlap red. No fire that day: one dashed disc.

**Run: constellations.** One per feature. Star: passed (size is duration), failed (red, numbered), could not run (amber diamond, numbered), skipped (dashed ring), running, not started. The open scenario's star is ringed. "Stars | Bars" switches the shape. The last five runs are drawn small under the Overview tab.

#### Greenhouse

**Home: the glasshouse**

| Part | States |
|---|---|
| Bench | One per host, with its CPU and RAM. A hot host's bench is outlined in dashed red and says "too warm". |
| Plant | Free: six leaves, and "until 14:00" or "all day". In use: a flower with the done share of its petals solid, and "12/40". App a build behind: four dry dashed leaves, and "needs build 412". Offline: a dashed red pot with a cross. Maintenance: a striped amber pot. |
| Whole picture | First run: one empty bench with three empty pots. Host not reporting: its bench is dashed and says for how long, and its plants are grey outlines that say "last known". Loading and error as in every idea. |
| On a phone | Benches one under the other, three plants to a row, at full size. |

**Sign.** Clear: one seedling. Tail risk: two leaning together, an amber dot where they touch. Clash: two crossing, red.

**Run: seed trays.** A tray per feature, five to a row. Came up (passed), withered (failed, red, crossed), never sprouted (could not run, an amber ring), left empty (skipped, outlined), coming up now (ringed in the accent), not sown yet (faint).

#### Hive

**Home: the comb** (470 px at most)

| Part | States |
|---|---|
| Frame | One per host: its name, its load, and a top bar the comb hangs from. A hot host's bar is red and its load says which figure. A host not reporting has a dashed bar and says for how long. Frames stand side by side and go to a new row when the line is full. |
| Cell | Free: an outline, and until when. In use: filled with honey to the run's progress, a line at the level, and the count. Offline: dashed red with a cross. Maintenance: striped amber. Host not reporting: grey dashes, "last known", and no honey. |
| Key | Includes the whole lab as a row of small cells. |
| Whole picture | First run: one frame with three empty dashed cells. Loading and error as in every idea. |
| A large lab | A state in "Show state": 100 invented devices on 5 frames. Only the picture changes. |
| On a phone | Frames one under the other, larger cells in rows of three and two. |

**Sign.** Clear: a cell. Tail risk: a cell with a dashed amber seam. Clash: a cell split in two with a red crack.

**Run: comb.** A stretch of comb per feature, rows of five and four that lock together. Capped (passed), cracked (failed, red), never filled (could not run, amber outline with a dot), left open (skipped, dashed), filling now, not started. Only the hexagon takes a click, and keyboard focus is a ring drawn on the cell.

#### Sonar

**Home: the scope** (440 px at most)

| Part | States |
|---|---|
| Band | In use, within 4 h, later today, not today. The band names are for the eye; each device's sentence says when it is needed. |
| Sector | One per host, between dashed spokes. The host's name runs round the bezel. A hot host's name is red with its worst figure. A host not reporting says "no answer for 14 min". |
| Sweep | Rests on the far edge of the sector of the host that answered last. It passes a host that does not answer without stopping. |
| Blip | Free: a dot. In use: a dot with a ring, at the centre. Offline: hollow, dashed red, with a question mark. Maintenance: an amber square. Host not answering: grey and hollow. Bright if its host has just answered, dimmer after one and two sweeps. |
| Code | Under its blip; if that place is taken, over it or beside it. At the centre, on the far side from the hub. With no free place it is left out. |
| More in use than the centre holds | The last blip drawn carries the count of the rest: "A12 +2". |
| Whole picture | First run: the rings and the sweep at rest, with nothing on them. |
| On a phone | The same scope; marks and codes are drawn larger. |

**Sign.** Clear: one echo in a ring. Tail risk: two side by side, the second hollow and amber. Clash: two on one spot, in a red ring.

**Run: soundings.** The bars of v04 hung from the surface: deeper is slower. A failed sounding has a dot under it.

#### Weather station

**Home: the sky over the lab**

| Part | States |
|---|---|
| Host | Calm (sun), building up (cloud, from 70% load), storm (from 90%), with CPU, RAM and whether RAM is rising, falling or steady. Not reporting: a dashed grey cloud, "No reading for 14 min" and the last figures. Its devices are chips with state icons. |
| Hours | 24 clouds; the taller, the more devices are booked that hour. An hour that has passed is hollow. Now is boxed. An hour with a clash or tail risk is tinted and carries the sign. |
| Day | The week strip picks the day the hours show. |
| Whole picture | First run: one station with no reading, and no hours. |
| In a narrow box | The hours stand in two rows of twelve, under about 575 px. With enlarged text, more rows of fewer. No hour is off the side. |

**Sign.** Clear: sun. Tail risk: an amber cloud. Clash: a red cloud with a bolt.

**Run: trace.** The bars of v04, with a flag over each scenario that failed (storm) or could not run (cloud), carrying its number. A failed bar also has a dot over it.

#### What every home does when a host stops reporting

"One agent stale" under "Show state". The words are the same in every idea; the drawing is the idea's own.

| Part | What it does |
|---|---|
| Notice | "host-east has not reported for 14 min", how this idea draws its devices, and that they are not counted as free. |
| Big number | 5, not 7. The line under it says 3 are not reporting and that 2 of them were free when the host last reported. |
| Needs attention | The silent host is first. |
| Running now | The run on that host says "last known". |
| Picture | Observatory: hollow nodes; the hub says 5. Greenhouse: grey outlines on a dashed bench. Hive: grey dashed cells under a dashed bar. Sonar: grey hollow blips. Weather station: a station with no reading. |
| Key | Gains one entry for the grey drawing. |
| A screen reader | Each of those devices says "last known:" before its state. |

#### The three component ideas

| Idea | Parts and states |
|---|---|
| Launch arc | Four stage points on a climb: done (filled), in progress (ringed), not started (hollow). A large dot where the run is now; none while queued. Stage names under the ground line, each under its point. |
| Loom | A thread per device, a row per fire, the latest at the bottom. A stitch where a device passed, a round knot where it failed, a diamond where it could not run, a gap where the fire never ran. Each knot is on the thread of the device that did not pass, so a device that keeps failing is a column of knots. A sentence beside it names each device and its count; the schedule's own record of a fire names the same device. |
| Ripples | One stone with an inner ripple (usual length) and an outer, dashed one (slow day). The second stone is in the accent colour outside both, amber between them, red inside the inner one. |

### 3. Defects found while building v06, and what was done

| Found | Done |
|---|---|
| The same overlap was a tail risk from one schedule and a clash from the other | The engine's rule is the same from both sides. |
| With text at 200% on a 320 px screen, 17 screens scrolled sideways | Long labels wrap; three layouts fixed. |
| Home pictures only shrank on a phone: labels near 6 px, marks too small to tap | Each picture is drawn for its width. A new check measures every drawing at seven widths. |
| The first v06 dial was 613 px wide | The home is back to the v04 sky chart at 440 px; the dial is its second face at that size. |
| Passed bars and cells were 2.2 to 2.5:1 against the panel | One token, at 3:1 or more, now in the audit. |
| Hive's run cells did not lock together, and a failed cell differed by colour only | A real comb; a failed cell is cracked. |
| The dimmest Sonar blip was 2.2:1 on the light theme | It stays at 70%. |
| Weather's past hours were faded to half, taking their numbers under 4.5:1 | They are hollow instead. |
| Labels collided at the centre of the Sonar scope, on the launch arc, and one ripple label was cut off | Laid out again; the picture check now catches all three kinds. |
| The keys under run shapes were made of disabled buttons | They are pictures. |
| In forced colours nothing showed which segment, tab or day was selected | Each has an outline. |
| Switching idea lost the theme and the component ideas that were on | Both travel with the switch. |
| The Sonar scope was 612 px wide, bigger than the dial that had just been found too big | It is 440 px, the size of Observatory's picture. Hive's comb went from 612 px to 470 px. |
| Three ideas had no "host not reporting" state and no first-run picture | Every home has both, and a check for each. |
| With a host silent the big number still counted its devices as free | It counts only devices that are reporting, in every idea, and says how many are not. |
| Sonar put offline and maintenance devices in the band called "free all day" | A device is placed by when it is next needed; the outer band is "not today". |
| Two devices in use on one Sonar host would have been drawn on top of each other | They fan out at the centre; past what it holds, the last carries a count. |
| Hive's wide layout was placed by hand for three hosts | Frames and cells are laid out by rule, for any lab. |
| In the bars of a run a failed bar differed from a passed one by colour only | It carries a dot beyond its end. |
| In forced colours, every chart drawn with boxes disappeared | Data keeps its fill there, and the theme follows the system palette. |
| The first-run page scrolled sideways on a phone, in every idea | The command scrolls inside its own box. |
| Weather's hours ran off the side of a phone and of a narrow laptop panel | Two rows of twelve in a narrow box. |
| Week tiles were of uneven height; "2 min 54 s" broke into four lines in a table | Tiles are one height; a figure in a table stays on one line. |
| Key swatches were announced as unnamed images; the scenarios tab skipped a heading level | Found by reading the accessibility tree; both fixed. |
| Every failure in a schedule's history was on its second device | The sample says which device failed at each fire. |
| The dial was said to hold 20 devices a ring each; measured, rings were unreadable past 17 | It goes to a ring per host by itself past 17. |
| The sky chart's labels collided at 8 devices on a ring | A ring with more than 6 devices leaves the top free for the host's name. It holds 24 devices; past that it still needs a rule. |
