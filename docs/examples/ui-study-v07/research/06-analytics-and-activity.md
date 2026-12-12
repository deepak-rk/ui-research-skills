# Analytics charts and the activity feed: evidence and patterns

Research note 06 for the hub's design study: evidence, not design. Sources are named by kind only. Ideas the study has already drawn are left out.

## 1. The job and its sub-questions

- **Pass rate over time.** Did quality move, is the move real, and whose fault is it? Better or worse than usual? Resting on how many runs? App or lab? Which suite? What changed that day?
- **Flaky tests.** Which results can I not trust, and what do I fix first? Which tests flip, at what cost, since when? Everywhere, or on one device or host?
- **Device utilisation.** Add, move or retire devices? How busy is each, and when? What keeps it from work? Do runs wait, and for which devices?
- **Activity feed.** Catch up, attribute, reconstruct. What happened since I left? A person or the hub? What is still wrong? What led up to this failure?

## 2. Patterns from neighbouring fields

### Pass rate over time

| Pattern (field) | Shows; encodes | Interaction | Why it works | Weakness |
|---|---|---|---|---|
| Run chart, run rules (health-care quality) | Daily rate round a median. Position; an over-long one-sided run is marked. | None | Such runs are rarely chance. | Needs 12 to 20 points; misses one-day spikes. |
| Share control chart (manufacturing) | Limits round a centre line, wider on thin days. Position; outside points change shape. | Hover | A thin day needs a bigger drop to alarm. | Assumes independent runs. |
| Funnel plot (health-care comparison) | A dot per suite or device: runs across, rate up, limits narrowing. Position twice. | Tap | League tables misrank small units; this does not. | No time order; labels collide. |
| Volume strip (market charts) | Run-count bars under the rate line. Length under position. | None | The denominator shows without a second axis. | Costs height. |
| Diverging loss bars (survey graphics) | Per day: passed above a zero line, runs lost to the lab below. Length, direction. | Tap | Each cause gets its own baseline. | App failures float between. |
| Loss waterfall (manufacturing) | Started, less cancelled, less lab losses, less app failures, leaves passed. Length. | None | Shows where runs went, as counts. | One period; no trend. |
| Event markers (operations monitoring) | Pins on the time axis: new build, agent update, device change. Position; shape by kind. | Open pin | A shift lines up with a cause. | Clutter. |
| Normal-range band (climate charts) | This week over the band usual for each weekday. Position, area. | None | Answers "unusual for a Tuesday?" | Needs weeks of history. |

Rows 1 and 2 tell change from noise. Rows 2 to 4 show what a percentage rests on. Rows 5 to 7 separate "the app got worse" from "the lab got worse". Delivery-metrics dashboards use monthly bins when counts are small.

### Flaky tests

| Pattern (field) | Shows; encodes | Interaction | Why it works | Weakness |
|---|---|---|---|---|
| Tests-by-runs grid (open-source build dashboards) | Row per test, column per run, outcome per cell. Position; colour and letter. | Sort, filter | Speckled row: flaky test. Full column: bad run. | Huge; mixes devices. |
| Weighted flip rate (scoring research) | Share of neighbouring runs whose result changed, recent ones counting more. Bar length. | Sort | Order-aware: "broke on Tuesday" is one flip. | Mixing devices invents flips. |
| Mix score (scoring research) | How near outcomes are to half and half. Bar length. | Sort | Needs no ordering. | Ten passes then ten fails looks most flaky. |
| Harm ranking (test-analytics services) | Table sorted by changes blocked and time wasted. List position; status word. | Sort, filter | Ranks by cost, not rate. | Buries rare critical tests. |
| Quarantine life cycle (test-analytics services) | Active, quarantined, disabled, fixed; fixed after 30 quiet days. Words. | Change state | A work queue; stale quarantines surface. | Can hide a real regression. |
| Reason grouping (test-analytics services) | A test's failures grouped by distinct reason, with counts. Ranked list. | Open | One reason across many tests points at the lab. | Reasons need normalising. |
| Split form strips (sports form guides) | Recent results as letters, split home and away: here, by device or host. | None | The split shows where it fails; letters need no colour. | Five results are mostly noise. |
| Retry mark (device-lab studies) | A mark where a failure passed on retry, same build and device. Shape. | None | Direct proof: nothing else changed. | Costs device time. |

Row 4 ranks by harm. Rows 1, 6 and 7 tell a flaky test from a flaky device. Compatibility studies read test-by-device results by their margins: failing everywhere blames test or app; failing on one model or host blames the lab. Services call always-failing tests broken, not flaky.

### Device utilisation

| Pattern (field) | Shows; encodes | Interaction | Why it works | Weakness |
|---|---|---|---|---|
| State timeline (machine monitoring) | A strip per machine over time, a segment per state. Length on a time axis; colour. | Zoom, tap | Shows when; aligned stops share a cause. | Thin segments vanish; hue-only. |
| Effectiveness factors (manufacturing) | Available time, speed and good output as three shares of planned time. Bars. | Drill down | Splits "could not run" from "ran badly". | The multiplied score hides which fell. |
| Loss waterfall, ranked reasons (manufacturing) | Lost hours by category as steps; reasons as ranked bars with a running total. Length. | Tap | Lost hours become a to-do list. | Needs reason codes. |
| Margin bars on a heat grid (calendar charts) | Row and column totals as bars beside the grid. Length beside shade. | None | The cycle reads by length, not shade. | One measure only. |
| Hourly occupancy curve (hospitals) | Mean, lowest and peak occupancy per hour of day. Position. | None | A once-a-day count misses the peak. | Averages hide the worst day. |
| Crowding words (public transport) | Three levels, each an icon and a word. | None | People act on categories, not percentages. | Thresholds differ; must be stated. |
| Busy-versus-wait curve (queueing theory) | Wait against utilisation: flat, then steep near full. Position. | None | 85% busy is not 15% spare. | Assumes random arrivals. |
| Service level, wait percentiles (contact centres) | Share started within a target time; median and slow-tail wait. Numbers. | Set target | People feel the tail, not the mean. | Arbitrary target. |

Rows 1, 4 and 5 show both how busy and when. Rows 7 and 8 cover queues. Queueing texts also draw arrivals and starts as two rising step lines: the vertical gap is the queue, the horizontal gap the wait.

### Activity feed

| Pattern (field) | Shows; encodes | Interaction | Why it works | Weakness |
|---|---|---|---|---|
| Grouping by key (feed services) | Events sharing actor, action and day, or target, action and day, become one counted line. | Expand | Forty lines become one. | Can hide the one that matters. |
| Episode (alarm practice) | A repeating fault is one entry that opens, counts and closes. Open or closed mark. | Expand | The unit is the problem, not the ping. | Needs pairing rules. |
| Person or system mark (audit-log guidance) | Human actions set apart from automated ones; every line names an actor. Shape, position. | Filter | Teammates' actions are not buried. | "The hub, for someone" is ambiguous. |
| Fixed line grammar (audit-log guidance) | Who, did what, to what, old and new value, link to evidence. Word order. | Follow link | Eyes land on line starts. | Long names push the verb away. |
| Two clocks (design-system guidance) | Relative time for scanning; exact time with zone on demand. Words. | Hover, tap | Recency at a glance, precision when cited. | Relative times go stale. |
| Unread divider (chat tools) | A line where the reader left off, with a count and a jump. Position. | Jump | Catch-up starts in the right place. | "Read" is hard to define. |
| Object history (version control) | The same feed scoped to one object, followed through renames. | Switch scope | One device's or schedule's story. | Misses causes on related objects. |
| First-out mark (process plants, incident tools) | Noise hidden; the first fault of a cascade marked. Order, mark. | Hide | The first event is usually the cause. | Needs synchronised clocks. |

Rows 1 and 2 collapse forty heartbeats into one line. Row 7 makes the feed one object's story. Ship and lab logbooks add: never rewrite; strike through, sign and date.

## 3. What breaks

- **320 px, text at 200%.** Thirty daily points get under 10 px each; strips and funnels lose labels; feed lines wrap to four. Bin by week; sentence first.
- **Three days.** No median, limits or usual band: they need 12 to 20 points. Show counts and say what is missing.
- **A year.** Daily points overplot; limit rules fire by chance; an old median hides a new normal. Bin by week; restart the centre line after a confirmed shift.
- **Zero-run day.** The rate is absent, not 0% and not 100%. Break the line, draw a hollow tick, leave the day out of medians. Utilisation that day is real: fully idle.
- **64 devices.** Sixty-four strips do not fit. Group by host or pool; show the extremes, summarise the middle.
- **2 devices.** Shares move in halves; pools and percentiles mean nothing. Use sentences and raw hours.
- **200 flaky candidates.** A rate-sorted list is topped by tests with four runs. Rank by harm, gate by run count, group by shared reason.
- **5,000 events a day.** One every 17 seconds: a live list moves under the reader. Collapse to episodes; default to people and problems.
- **Long names.** Truncation leaves identical stems. Put the differing part first, or wrap; set labels above bars.
- **Colour removed.** Red and green merge; shade-only grids and state strips go blank in forced colours. Use letters, texture, shape, direction.
- **Keyboard and screen reader.** A chart with no table reads as nothing; a long table hides the trend; new feed items move the reading point. Sentence, then table; hold new items behind a counted button.

## 4. What research says

- **Perception.** Classic laboratory experiments, repeated with a large online crowd: position on a shared scale is judged best, then length, then angle, area and shade.
- **Signal and noise.** A simulation study of health-care run charts: run-length and crossing rules keep false alarms near one in twenty; the trend rule is nearly useless; limit-only rules false-alarm more as series grow.
- **Small counts.** Health-service guidance and statistics papers: limits must widen as the denominator shrinks; zero failures in n runs still allows about 3 in n.
- **Pooled rates.** Statistics teaching: averaging daily percentages differs from pooling counts, and a changed device mix can reverse a trend.
- **Dual axes.** A statistics office and chart-tool makers, from worked examples: readers compare unrelated scales and read crossings as events. Stack panels instead.
- **Many series.** Controlled experiments: separate small charts beat overlaid lines. Below about 24 px of height, folded band charts with two bands read more accurately than plain ones; four bands were slower and worse.
- **Overplotting.** Statistical-graphics practice: piled-up dots hide the count; bin, jitter or spread them into a swarm.
- **Queues.** Queueing mathematics, simplest model: time in the system is twice the service time at half load, five times at 80%, ten at 90%.
- **Feeds and alerts.** Eye-tracking studies: people scan line starts and headings. Hospital alert studies: up to three quarters of alerts overridden; acceptance fell about 30% per extra reminder.
- **Access.** A study with screen-reader users: far less accurate, and about three times as long, on web charts; tables are essential but tedious. Web accessibility guidelines require a pause control for auto-updating content.

## What this suggests we try

The four judged strongest are marked.

1. **Noise band** (pass rate, strongest). The daily rate runs inside a band that widens on thin days; a point outside changes shape and gains a word. Why: control charts and funnel plots; one mark carries rate, run count and noise. Fails: under twelve days of history; one bad build failing many runs.
2. **Shift bracket** (pass rate). A bracket over the days since the rate settled on one side of its median, labelled "lower for 9 days". Why: run rules give few false alarms; the label is the twin in words. Fails: one-day spikes.
3. **Lab loss strip** (pass rate). Three thin panels on one time axis: runs per day, app pass rate of valid runs, share of runs lost to the lab. Why: stacked panels beat dual axes. Fails: 320 px height; misfiled failure kinds.
4. **Harm ledger** (flaky tests). A ranked list; each test's bar is the device hours its false failures and reruns cost, with flips and run count as words. Why: analytics services sort by impact; length on one baseline. Fails: no cost data.
5. **Blame dumbbell** (flaky tests, strongest). Per test, two dots on one scale: failure share on its worst device and on all the others. A long gap blames the device; two high dots blame the test. Why: position; the margins logic of compatibility studies. Fails: few runs per device.
6. **Flake funnel** (flaky tests). Every test a dot: runs across, flip rate up, limits narrowing. Dots inside are "too early to say"; dots above are the work list. Why: funnel plots stop small samples topping a ranking. Fails: a new lab; 320 px.
7. **State ribbons** (utilisation). A ribbon per device across the week, cut into in use, idle, being checked, offline and unreachable by texture and colour, with a share-of-time bar. Why: state timelines show how busy and when; gaps aligned down a host blame the host. Fails: 64 devices.
8. **Pool pressure plot** (utilisation, strongest). A dot per device pool: share of time in use across, slow-tail wait up, the knee marked. Top right needs more devices; bottom left is spare. Why: the queueing curve; separates "too few" from "the wrong ones". Fails: two devices; few runs.
9. **Hours staircase** (utilisation). All device hours stepping down: less offline and unreachable, less being checked, less idle, less runs the lab failed, leaving useful hours. Why: loss waterfalls give counts, not a multiplied score. Fails: no trend; night idle swamps it.
10. **Episode lines** (activity, strongest). Repeats fold into one line with a count, a span and a state: "Host 2 missed 40 heartbeats, 14:02 to 14:22, back since". Open episodes stay on top. Why: alarm practice, feed grouping, overload studies. Fails: bad pairing merges two faults.
11. **While-away digest** (activity). A divider at the last visit; above it three lines: what is still wrong, what people changed, counts of the rest. Why: unread dividers; readers scan headings first. Fails: shared screens; first visit.
12. **Lead-up trail** (activity). On a failed run: earlier events on the same device, host, build or schedule, oldest first, each with minutes before the failure, the first abnormal one marked. Why: event recorders and first-out marks. Fails: unsynchronised clocks; coincidence read as cause.
