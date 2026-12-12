# Hosts and builds: component research

Evidence and patterns for two components: hosts (load and heartbeats) and builds. Nothing here is a screen design. Each pattern names its field and a source kind: **D** documentation read for this file; **S** a published study; **G** guidance or a practitioner's text; **K** common practice in that field, not re-read in this pass.

## Hosts: load and heartbeats

### 1. The job

Tell a person in one look whether the lab's machines can be relied on right now.

- Are all hosts reporting? If not, which one, and since when?
- Is one overloaded, and did that slow or break my run?
- Can this host take one more device or run?
- Which host has an old agent or lacks a tool?
- How old is the figure in front of me?

### 2. Patterns from other fields

| Pattern (field, source) | Shows and encodes | Relies on | Why it works | Weakness |
|---|---|---|---|---|
| Normal-shape glyph (process control; G, S) | Three to six figures on spokes, each scaled so its normal limit sits at one radius. Calm is an even shape; trouble is a spike. Shape, radial length. | A glance; focus for figures | The shape is read whole, and the spike points at the cause | Radial length is judged poorly; shape changes with spoke order; area exaggerates |
| Row of identical dials (aircraft engines; patent summaries, K) | One dial per engine, scales turned so normal needles line up. Angle, alignment. | A glance | A break in a line is seen before any number is read | Lines up at one working point only; needs three or more units |
| Analog bar with normal band (process control; G) | A pointer on a short scale over a shaded normal band and alarm zones; a small trend beside it carries the same band. Position; colour only when abnormal. | Nothing | Value and meaning arrive together; a bank of them is checked in about two seconds | Needs a true normal per host; default limits breed false alarms |
| Busy, queued, errors (performance method; G) | Per resource: share of time busy, work waiting, error count; "?" where unknown. A text grid. | Reading | Waiting work explains "slow" when the average looks fine; errors are quickest to judge | Nine cells a host; agents seldom send queue figures |
| Layered-band strip (time-series research; S) | A trend folded into two bands to fit 6 to 12 px of height. Position plus depth of colour. | Teaching; hover | Readers stayed accurate at 6 to 12 px; a plain line needs about 24 | Must be learned; depth of colour dies in forced colours; four bands hurt |
| State band (dashboards; D) | One band per host. Equal states merge into one block; missing data is a gap. Length is duration; position is time. | Hover for times | A gap's length is read straight off the time axis | Short states vanish when narrow; an option that bridges small gaps hides brief silences |
| Due-time check (job-heartbeat monitors; D) | Five words: new, up, late, down, paused, worked out from last signal, period and grace. Word and sign. | Nothing | "Late" warns before "down"; "new" never alarms; "paused" is a person's choice | Needs the expected period; a long grace hides trouble |
| Rhythm on a ruled grid (heart monitors; clinical texts, K) | Regular beats on a time grid. A missed beat is a longer flat stretch, counted in squares; a pause of a few seconds has its own name, apart from "no rhythm". Position, rhythm, a moving sweep. | A glance | A break in rhythm stands out; the grid makes its length countable | Constant motion; an hour of beats is far too dense |
| Readiness plus hold flag (container orchestration; D) | Ready is yes, no or unknown (not heard from for under a minute). "Scheduling off" is a second flag set by a person. Two words. | Nothing | Splits "it says it is broken", "we cannot tell" and "we chose to stop" | Combined labels get long; unknown is often painted like "no" |
| Capacity, promised, used (container orchestration; D) | Total, the part reserved by requests, the part in use, and a count such as "31 of 110 slots". Segment length on one scale. | Nothing | New work is judged against what is promised, not what is idle now | Three shades; people confuse reserved with used |
| Figure with age and budget (monitoring practice; D, G) | Each figure carries its time and a freshness budget set from the expected interval. Past it the figure greys and states its age; a trend line ends instead of running on. Text, tone. | A ticking clock | Showing the last value as if live is the default failure | Clock skew; grey alone fails forced colours |
| Supported-skew window (container orchestration; D) | A rule with a direction: the agent is never newer than the control side and at most three minor versions older, with worked examples. Order, text. | Reading | Says which difference matters, not only that one exists | Needs a declared policy and versions that sort |

Notes:

- Public status pages draw a bar per day and give "no data" its own grey. A partial outage weighs 30% of a full one, so the colour is a judgement, not a count (D).
- Network panels use one lamp per port: lit, blinking, amber, off. "Off" means down, disabled or empty: three states, one sign (K).
- Drum recorders wrap a day into stacked rows of equal time. A quiet spell is a flat row, and daily habits line up (K).

### 3. What breaks

| Condition | What goes wrong |
|---|---|
| 320 px, text at 200% | Aligned rows wrap, and alignment was the point. Sixty marks are under 5 px each and cannot be tapped. Spoke labels collide. |
| 1 host | Odd-one-out has no peers. A trend scaled to itself makes noise look like trouble. Only the host's own normal band helps. |
| 8 hosts | Three bars each is 24 bars with no focus. A list sorted by load reorders under the reader. |
| Never sent diagnostics | An empty bar or flat line reads as idle. A glyph missing a spoke looks calm. "No figures" needs its own drawing and must not sort as lowest load. |
| Colour removed | Layered bands, state bands and lamp rows go flat. A short red bar stays short, but short against absent is a 2 px difference. |
| Keyboard | A stop per bar is 480 stops for 8 hosts. Detail shown only on hover is out of reach. |
| Screen reader | A sparkline with no words is an unnamed image; a 60-bar strip is 60 numbers. Each needs one sentence: "2 gaps in the last hour, the longer 6 min, ended 10:14". |
| Hub cut off | Every host goes silent together and looks like eight faults, not one. |

### 4. What research says

| Claim | Kind of source |
|---|---|
| Readers judge position on a shared scale best, then length; angle and area are worse. The gaps are small and depend on the task. Bars and ticks are for reading values; dials, rings and filled shapes are for noticing. | Classic perception experiments, replicated online; later reviews urge caution |
| Dashboard gauges show little for their space. A linear bar with a target mark and two to five bands of one hue shows more and survives greyscale. | A practitioner's design specification; argument, not experiment |
| Word-sized trends work in tables when they share a scale, sit on a grey normal band and end in a dot tied to a printed number. Scaling each to itself makes unlike series look alike. | An information-design author's notes |
| A line chart reads best at about 24 px high; a two-band layered chart holds at 12 or 6 px; four bands cost time and accuracy. | A controlled experiment; small student sample; value comparison only |
| A bare number or a lone threshold line makes the reader recall what normal is. A band on the indicator and on its trend removes that step. Colour should appear only when something is abnormal. | Process-industry display guidance; practice-based, few published figures |
| Averages hide bursts: a five-minute mean of 80% hid seconds at 100%. Waiting work is the direct sign of overload. | A practitioner's performance method with case examples |
| Alarms multiply when adding one is free. In one hospital study 77 beds produced about 2.5 million alarms in a month, 187 audible per bed per day; 89% of the reviewed heart-rhythm alarms were false, and one patient's untuned limit caused 211 an hour. The device standard ranks alarms by the response they demand: stop now, replan, plan for later. | Encyclopaedia history; an observational study; a standard read through commentary |
| A monitoring system once returned a vanished target's last value for up to five minutes; it now writes a stale marker so the line ends at once. A field report tells of a frozen reading trusted for an hour. In both, age became part of the value. | A maintainer's design note; one incident report (anecdote) |

## Builds

### 1. The job

Tell a person which file to trust and where it is now.

- What is the newest build I can trust for this platform and branch? Why is a newer one not offered?
- Is it on the device already? If not, how long?
- Which devices run an old build?
- Where did this file come from, and is it intact?

### 2. Patterns from other fields

| Pattern (field, source) | Shows and encodes | Relies on | Why it works | Weakness |
|---|---|---|---|---|
| Withdrawn, not deleted (package indexes; D) | A bad version stays listed, marked, with a reason; installers skip it unless asked for exactly. List position; a text mark. | Reading | History stays honest; people who have it learn why | The reason is optional; the list grows |
| Moving name, fixed identity (artifact registries; K) | A tag is a name that moves to a newer file; a digest never changes. Tags sit as chips on the row they point at, beside a short digest. | Copy, hover | Separates "what is current" from "what exactly is this" | A tag moves silently; digests are unreadable |
| Provenance mark that opens (package registries, supply-chain framework; D) | A mark on a version that opens to source commit, build recipe, build place and a public log entry. Four levels: none, recorded, signed, hardened. Sign plus sentence. | A click | The mark is backed by links a person can inspect | A tick over-reassures: it says where a file came from, not that it is safe |
| Status by who must act (test-distribution services; D) | About twelve words in three colour groups: you must act or it is dead; under way; testable. Plus days until expiry. Colour group, word. | Nothing | Colour answers "must I do something?" | "Expired" and "rejected" share one colour; twelve words to learn |
| Tester funnel (test distribution; D) | Per build: who accepted, who installed. Counts in order. | Opening the list | Shows reach, not only existence | A count hides which person or device |
| Component-by-environment grid (release tools; D) | Rows are components, columns are environments, each cell the version there; a column opens its history. Grid position, text. | Click, scroll | "Which version is where" in one look | Wide; fails on a phone and past a few dozen columns |
| Wanted against actual (delivery tools; D) | Two separate answers: does it match what was declared; is it healthy, on six levels from healthy to unknown. A parent takes its worst child, and unknown ranks worst. Two signs, two words. | Nothing | Drift is measured against a stated target; not knowing is never good news | Needs a declared target; "worst wins" hides how many |
| Rings and counts (update and firmware consoles; D in part, K) | Devices in ordered groups; a version moves group by group. "9 of 12 on target"; "2 versions in use". Order, count. | Admin set-up | Limits damage; drift becomes one number | Heavy upkeep for a small lab; a count does not say which version is right |
| Fetch, then check (download tools, installers; K) | Separate stages with their own progress: bytes arriving with rate and time left, then checking. A block map colours pieces missing, held, checked, failed. Length; colour grid. | Nothing | "All bytes copied" is not shown as done; a failure has a stage | The block map is colour only; a one-second check flickers |
| Mismatch as evidence (package tools; K) | Expected and received fingerprints side by side; the file is refused; the next step is named. Aligned text. | Reading, copy | Evidence and an action, not a bare verdict | Long fingerprints are unreadable; a cut-off copy and tampering look alike |
| Chain with marked gaps (museum provenance; D) | Owners in time order. A semicolon is a direct hand-over; a full stop is a gap; "probably" marks doubt; notes cite proof. Punctuation, words. | Reading | A gap is stated, not hidden | The convention must be learned; text only |
| Lit power path (backup-power panels; K) | A one-line diagram of the route energy takes. The live route is lit; an open switch is a break; the battery shows time left, not percent. Position along a path; line state. | A glance | "How far did it get, and by which route" is one look | Many loads crowd the line |

### 3. What breaks

| Condition | What goes wrong |
|---|---|
| 320 px | A device-by-app grid and a four-station line do not fit across. The grid must regroup by build; the line must stand upright. |
| 500 builds | The trusted head is buried. The newest row is often unusable (still checking, failed). Pointers scroll out of sight. |
| One build | "Changes since" and drift have nothing to compare. "Newest trusted" and "only" are the same thing and should say so. |
| None | A "newest" tile shows a blank. One platform may have builds and the other none. The empty state must name the next step. |
| Long branch names and commit titles | Cutting the end hides the part that differs, often a ticket number. Wrapping makes rows uneven. At 200% text a branch chip is wider than the screen. |
| Colour removed | Checking, verified and mismatch differ only by the colour of one sign. A copy ring loses its fill. A marked shelf loses its mark. |
| Keyboard and screen reader | A fingerprint is read out character by character. Progress announced at every percent floods the listener. A grid cell without row and column names is a bare number. |
| Silent host, no checksum | "On 9 devices" counts last-known devices as certain. "Nothing to check against" is shown as "verified". |

### 4. What research says

| Claim | Kind of source |
|---|---|
| A trust mark means only what its checks cover. Provenance records who built a file, how and from what. The lowest level is easy to forge, and no level says the code is safe. | A supply-chain integrity framework; registry documentation |
| A withdrawn version that stays listed with its reason serves people who already installed it. Deletion leaves them with no explanation. | Package-index documentation and its specification |
| Marks needed to understand a picture must reach 3:1 against their neighbours, and colour may not be the only cue. In forced colours, fills, strokes and borders are replaced and shadows removed, so state must live in shape, border and words. | Explanatory notes to the web accessibility guidelines; browser documentation |
| Thirteen blind and low-vision screen-reader users wanted the overall picture first, then extremes, then values on demand. Tables were tedious; long strings of numbers in a label were poor. | A small interview and prototype study |

## What this suggests we try

Thirteen candidates, none already drawn in the study. Four are marked strongest.

**Hosts**

1. **One scale** (strongest). One short scale per host with a shaded normal band; processor, memory and disk are three lettered ticks on it. In a list the scales line up, so calm hosts keep their ticks in the band and the odd host steps out. *Why:* position on a shared scale is the best-read cue; the band supplies "normal"; letters survive forced colours; alignment gives the odd-one-out effect of an instrument row. *Fails:* two ticks at one value overlap; 85% on a disk and on a processor mean different things; a host without figures needs an empty scale that says so.
2. **Load kite.** A small shape per host, one spoke per resource, each scaled so its limit lies on a dashed circle. A calm host is an even shape inside; an overloaded one pushes a labelled point through. *Why:* operator displays use shapes whose evenness means normal; plain star shapes compare well side by side. *Fails:* three spokes always make a triangle; spoke length is misjudged; a missing figure makes the shape lie.
3. **Silence ruler** (strongest). The last hour as one thin ruled line with a tick every ten minutes. Arriving beats draw nothing. Each silence is a solid block as long as it lasted, labelled "4 min"; one still running is open at its right end and grows. *Why:* a state band makes a gap's length readable; display guidance keeps normal quiet; a ruled grid makes length countable. *Fails:* gaps under a minute vanish at 320 px; a flapping host draws a comb; it is blind to beats that are slow but present.
4. **Age bar.** Per host, a bar that grows with the time since it was last heard, on a scale marked "late" (one interval missed) and "silent" (interval plus grace). A fresh host is a dot at zero, so a healthy lab is a column of dots. *Why:* age is part of a figure; a "late" tier warns before "down". *Fails:* a bar creeping every second distracts, so it must step; seconds and hours need a squeezed scale; if the hub loses its own link, all bars grow together and must be reported as one cause.
5. **Kinds of quiet.** One sign per cause, differing in outline: never reported (dotted, empty), late (outline with a tick), silent (hollow, question mark, age), blocked (bar across, who and when), conflict (two outlines overlapping). *Why:* orchestration tools keep "unknown" apart from "no", and a person's hold apart from both; lamp panels show what one "off" costs. *Fails:* without a clean-stop signal, "down" cannot be told from "silent"; five signs must be learned; states combine, as in blocked and silent.
6. **Room left.** Per host, one bar on a scale of device places in three parts: in use (solid), promised to runs due within the hour (hatched), free (hollow), with "3 places free" in words. *Why:* orchestration tools judge new work against what is promised; places are countable. *Fails:* it needs a forecast from schedules; a limit of two makes a silly bar; load, not places, may be the true limit.
7. **Skew ladder.** Versions as rungs, newest on top. The hub's rung is marked and a bracket spans the rungs it supports. Each host is a dot on its rung; a dot outside the bracket carries the word "unsupported". *Why:* skew policy is a window with a direction; position on an ordered scale shows distance. *Fails:* no declared window; versions that do not sort; one host; six tools would need six ladders.
8. **Load under run.** On a run's page, the host's load trace sits under the run's own timeline on the same time axis, with its normal band. A slow or failed step stands over the peak that may explain it. *Why:* guidance puts a trend beside the thing it explains, not behind a click; averages hide bursts. *Fails:* one sample a minute is too coarse for a short run; old agents send nothing; coincidence reads as cause.

**Builds**

9. **Journey line** (strongest). One line with four stations: source, hub, host, device. A checked step is solid; a step under way is dashed, with time left; a failed or unproven step is a break with its reason. The file check is a gate between stations, and a station can carry a count ("3 of 4 hosts"). *Why:* power panels light the live route; provenance writing marks a gap instead of hiding it; download tools keep fetching apart from checking. *Fails:* fan-out to 64 devices; a build with no target stops half way; at 320 px it must stand upright.
10. **Skipped because.** Under the "newest trusted" answer, the newer builds it passed over, one reason each: "418 file check failed", "417 still copying", "416 debug". *Why:* indexes keep withdrawn versions listed with a reason; a trust mark means only what its named checks cover. *Fails:* teams define "trusted" differently; twenty skipped builds; when nothing passes, it must say so plainly.
11. **Build shelves** (strongest). For one app, a shelf per build, newest on top, the target shelf marked. Each device is a chip on the shelf of the build it runs. Devices on a silent host are outlines marked "last known"; devices without the app sit on a bottom shelf. *Why:* release tools answer "which version is where" by position; drift needs a declared target; unknown must not count as current. *Fails:* a long tail of old builds needs folding; several apps need several sets; 64 chips become counts.
12. **Mismatch slip.** A failed check as a slip: expected and received fingerprints in two aligned rows (first and last eight characters), what the hub did ("set aside, cannot be installed"), which devices already run that file, and one action ("fetch again"). *Why:* package tools show both values; an alarm should name the response; a withdrawn version stays listed for those who have it. *Fails:* fingerprints mean little to most people; a cut-off copy and tampering look alike; "no checksum published" needs its own word, not "verified".
13. **Branch heads.** The list as one row per branch: its newest trusted build, with older ones folded under a count. Stale branches sink. *Why:* registries show movable names, not every file; in 500 rows the head is lost. *Fails:* long branch names; hundreds of branches; a hunt for one old build number needs search.
