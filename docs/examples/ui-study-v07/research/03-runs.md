# Runs: list and detail

Evidence and patterns for the run list and run page, from about fifty pages of product documentation, engineering posts, peer-reviewed studies and accessibility guidelines. Sources are described, not named.

## Run list

**Job:** one row says whether a run needs me. **Asks:** Passed? App or lab? New or old? Rerun of what? Queued until when?

| Pattern | Shows, encodes, interaction | Works because | Weakness |
|---|---|---|---|
| Tests-by-runs grid (open-source CI dashboards) | Test rows, run columns, a coloured cell per result; sorted by flakiness | Flaky test: a broken row. Lab outage: a full column | 200 rows on a phone; needs stable names |
| Attempts in one run (hosted CI) | A rerun becomes attempt 2 in an attempts menu; "failed only" keeps other results | No duplicate rows; first failure kept | A pass on retry looks clean |
| State words (crash reporting) | "New", "regressed", "escalating"; first seen, last seen, count | Answers "is this new?" unopened | Needs history and sound grouping |
| Own status for lab failure (open-source build consoles) | "Infra failure": own colour, own action (rerun or report, not fix) | Says whether to open the run | Colour alone; status lost between step and parent |
| Departure board (airports) | Planned time, expected time, gate, status word per line | A waiting item shows where and when | Estimates drift; rows reorder |
| Line score (sports) | A cell per period, then totals; a mark for "not played" | Columns align down a list; unplayed is not zero | Ten columns at 320 px |

Spreadsheet in-cell bars compare durations down a column; one outlier flattens the rest.

## Stages

**Job:** say where the run is, how long it will take, where it stopped. **Asks:** Slow or stuck? Slower than usual? Which stages never ran?

| Pattern | Shows, encodes, interaction | Works because | Weakness |
|---|---|---|---|
| Step list (hosted CI) | A row and time per step; the failed step opens itself | The stage that died is already open | Times are numbers, not lengths |
| Stage graph (self-hosted CI) | A node per stage in order; skipped is grey with dotted connectors | Order and state at once | Equal spacing hides time; skipped stages once looked run |
| Timeline with zoom (build servers, trace viewers, profilers) | Bar length is time; zoom while an overview strip stays whole | Time read as length | One stage at 95% leaves five slivers |
| Many-bar rest (music notation) | A long silence is one thick bar with its count above; every silence has a sign | Shrinks the dominant part yet states its size | Length stops meaning time |
| Order tracker (retail, parcels) | Latest status first; dated steps; an expected window | It is what people look for | Equal steps hide the long one |
| Honest estimate (build servers, usability guidance) | Elapsed against usual; "unknown" or "likely stuck" rather than a wrong figure; steps counted, not percent; rough, padded times | A precise figure that misses costs trust | One average hides the spread |

Surgical checklists use three named pause points, each a short list confirmed aloud: a model for preflight.

## Scenarios

**Job:** show which tests failed, whether together, and what the screen looked like. **Asks:** One feature or all? One moment or spread? New? Retried?

| Pattern | Shows, encodes, interaction | Works because | Weakness |
|---|---|---|---|
| Suite tree (test-report tools) | Feature, test, step; rolled-up counts; marks for "changed since last run" and "changed on retry" | Familiar; folds | 200 rows; indents on a phone |
| Worker timeline (test-report tools) | A bar per test at its real start; length is time, colour result | Bunched failures point at one outage | Colour alone; 200 slivers |
| Icicle (profilers) | Width is share of time, depth is level, root on top; click to zoom | Could hold stages and tests in one picture | Thin blocks lose labels |
| Piano roll (music editors) | Time across, a lane per voice, a block per note, a now line | Notes still to come are visible | Lanes need width; one device plays one note at once |
| Key plays (sports play-by-play) | Every play in order; a switch for scoring plays only | Failures alone tell the run's story | Loses feature grouping |
| Thumbnail sheet (video players) | Many small frames in one image, with an index; the player crops a tile | One request, not hundreds | Big sheets slow the first preview |

Evidence stays cheap when only failed tests carry images, images load near the screen, and one stands for a reason group.

## Log

**Job:** lead to the reason in 10,000 lines; keep a live log readable. **Asks:** Where does each stage start? First error? Any silence? What is new against a good run?

| Pattern | Shows, encodes, interaction | Works because | Weakness |
|---|---|---|---|
| Folding by section (hosted CI) | A header and duration per section; the failed one opens, quiet ones start shut | 10,000 lines become six headers | Search can miss shut sections |
| Interesting lines only (job-result viewer, code-review diffs) | Lines matching failure patterns, with context; the rest behind "N lines hidden" | Reading starts at the evidence | Error words found 41% of explaining lines |
| Scroll-bar marks (terminal log viewers, code editors) | Errors marked at their place in the file; a key jumps to the next | A map of trouble; jump to first error | Colour alone; solid red in a bad log |
| Lines over time (observability tools, protocol analysers) | Lines per time slice, stacked by level; a column of time since the previous line | Silence is an empty slice; a time-out, a gap | Needs width |
| Difference from last pass (research prototype, one vendor) | Only lines absent from the last passing log | Held over 90% of explaining lines | Needs an earlier pass; ids and durations flood it unless stripped |
| Live tail (log services) | The stream stops when the reader scrolls up | The page never moves under the reader | Unseen lines pile up unless counted |

## Failures

**Job:** say whose problem it is, how many problems, whether they are new. **Asks:** App, lab or setup? One cause or many? First seen when?

| Pattern | Shows, encodes, interaction | Works because | Weakness |
|---|---|---|---|
| Category, message, tests (test-report tools) | Assertion failures default to "product defect", could-not-run to "test defect"; same messages fold | Twenty tests on one message is one row | Status is a weak proxy for cause |
| Unique errors (test-report service) | A row per normalised message, its test count, biggest first; "new" or "known" against an earlier run | Shows why, not which | Ids and timestamps shatter one cause into many |
| Owner label (observability tools) | Each failed job is "code", "platform" or "unknown", plus a finer label | Says who should act | Twin errors get neighbouring labels |
| Grouped issue (crash reporting) | Grouped by stack, then type, then message; first seen, last seen, "regressed" | One issue per cause, with an age | Changing text splits; a loose key over-merges |
| Clusters tied to the grid (open-source CI dashboard) | Clusters by status and message, largest first; picking one lights its cells | Shows a cause spread over tests and runs | Inherits the flaws of grouping by text |
| Summary before the log (build-tool engineering post) | Grouped failures, counts and each test's recent record, above the raw output | Headline first; history separates flaky from new | Could not yet say "new on this branch" |

## What breaks

An empty cell means it holds.

| Case | List | Stages | Scenarios | Log | Failures |
|---|---|---|---|---|---|
| 320 px, text at 200% | Wide tables, grid columns | Six words in a row; short stages under 2 px | Tree indents; a mark per test | Timestamps fill half a line | Screenshots side by side |
| 200 scenarios | | | Marks under a 24 px target; no labels; 200 rows | Test boundaries get lost | 200 rows and images unless grouped |
| 3 scenarios | "67% passed" overstates | | Pictures look empty | | Group heading round one item |
| Died in stage 2 | Empty bar and "0 failed" read as a pass | "Not reached" drawn like "skipped" | Nothing to draw | The answer is the last lines | A reason without tests; a pass rate without a denominator |
| Queued | Only a position to show | 0% looks stuck | Empty | An empty box looks broken | |
| 60-character names | Device names push columns | | Cutting the end hides what differs; names share prefixes | | Messages run to hundreds of characters |
| No colour | Bar segments merge; lab looks like app | Done, skipped and not reached merge | Fills vanish in forced colours | Level colours and scroll-bar marks vanish | Kind marks merge |
| Keyboard, screen reader | Reordering rows drop focus | Every percent tick announced | 200 tab stops; hover-only detail | Every line announced; new lines move the scroll | Images without words |

## What research says

| Finding | Kind of source | Bears on |
|---|---|---|
| On five-second bars a stall felt longer, a late speed-up shorter. None covered 40-minute waits | Small lab experiments | Stages |
| Arrival predictions drawn as a few countable outcomes were read more precisely than curves; drawn uncertainty beat worded uncertainty | Lab and crowdsourced experiments | Stages |
| People tracking an order look for an expected time, a stage bar and a dated history; long silence reads as failure | Usability testing; expert review | Stages, list |
| In 17,906 pass-then-fail log pairs, error words found 41% of explaining lines; lines new since the last pass, over 90%. Engineers read from the end. Developers spent 13 to 25% of task time on error messages; about 60% of fixes touched a method named in the stack trace | Mining studies; engineering post; eye-tracking study | Log, failures |
| Of 810 flaky tests, 75% failed in clusters averaging 13.5 tests, mostly from network or outside services | Empirical study, 22 projects | Failures |
| 46 to 96% of clinical drug alerts were overridden. At one large company 84% of pass-to-fail changes involved a flaky test | Systematic reviews; engineering post | Failures, list |
| Small multiples beat animation for trends; position is judged better than area or colour; a cut axis misleads even when marked | Lab and crowdsourced experiments | Scenarios, list |
| Blind and low-vision people trusted tables but tired at hundreds of rows; a tree with summaries and direct jumps worked | Mixed-methods study, 13 people | Scenarios |
| At 320 px only tables and diagrams may scroll sideways, in their own box; moving content needs a pause; colour is never the only sign | The web accessibility guidelines | All |

## What this suggests we try

Eleven candidates, none in the drawn set. Four are marked strongest.

**Shape of a run** (stages and scenarios in one picture)

1. **Win-loss rows.** A line per feature, a tick per test in run order: up for passed, down for failed, a hollow diamond for could not run. The six stages are the first line; a ring marks now. *Why:* direction needs no colour; position is the best-read channel. *Fails:* no durations; an 80-test feature wraps. **Strongest.**
2. **Folded tape.** One tape in real time: five short stages at readable width, the long test stage pleated, its minutes printed on the fold. Opened, every test sits at its real time; live, the tape grows. *Why:* a cut axis misleads unless the number is printed; failures bunched in time expose one outage. *Fails:* comparing two tapes by length.
3. **Line score.** A two-line table: six stage cells, a cell per feature holding failed over total, then totals. The cell in play is boxed; a stage never reached holds a dot. The same row serves the run list. *Why:* screen-reader users trusted tables; fixed columns align down a list. *Fails:* past ten features.

**Run list**

4. **Attempt stack.** A rerun is not a new row. It hangs under its run as "attempt 2: failed tests only, 12 of 14 now pass", and the parent carries a "passed on retry" mark. *Why:* hiding the first failure hides flakiness. *Fails:* a rerun on another device or build is another experiment.
5. **Departure board.** Queued, running and scheduled runs on one board in time order: device, planned start, expected start, status word. A queued row reads "2nd in line, about 14:20". *Why:* people tracking anything look first for an expected time. *Fails:* estimates jump when a run ahead dies early.

**Stages**

6. **Pace band.** For a live run: time across, tests done up. A band shows where earlier runs of this suite stood at each minute; this run's line climbs through it; the band's end is the finish window. Below the band the word becomes "slower than usual". *Why:* drawn uncertainty beat worded uncertainty; rough estimates keep trust. *Fails:* under three comparable runs. **Strongest.**

**Log**

7. **New lines only.** A switch hides every line that, ids and times stripped, was also in the last passing log on this device. The rest keeps its line numbers between "N lines hidden" folds. *Why:* that difference held over 90% of explaining lines; error words, 41%. *Fails:* no earlier pass; a new build changes everything. **Strongest.**
8. **Log spine.** A thin strip beside the log is the whole log: a segment per stage, a tick per error, a numbered tick per failed test. A long silence becomes a row: "no output for 4 min". *Why:* scroll-bar marks work as maps; engineers start from the last error. *Fails:* at 320 px; when most lines are errors.

**Failures**

9. **Reason rows.** The tab lists reasons, not tests: kind mark and word, the message's first line, a dot per test hit, one screenshot for the group. One row of twenty dots and twenty rows of one are different shapes. *Why:* three in four flaky tests failed in clusters. *Fails:* ids in messages shatter groups; a vague message merges strangers. **Strongest.**
10. **Two piles.** Under the verdict, two stacks: the app's failures, and the rest (lab and setup, marked apart). A block per reason, as tall as its tests. Only the first pile touches the pass rate; each has its own action. *Why:* build consoles give lab failures their own status and action. *Fails:* a wrong or unknown kind needs an "unsure" pile.
11. **Reason strip.** Beside each reason, a cell for each of the last ten runs on this device, marked where it appeared. One mark at the end is new; a solid run, a standing fault; scattered marks, a flaky one. *Why:* the grid pattern; "first seen" in crash tools; small multiples. *Fails:* no history; grouping that shifts between runs.
