# Schedules: the list, one schedule's week, two bookings meeting

Component research for version 07: evidence and patterns only. Sources are named by kind. What the study has already drawn is not repeated.

## 1. Schedule list

**Job.** "What fires when, on what?" in one scan. Sub-questions: what is next, how soon, on which device; what is paused; did the last fire start, and why not; which devices hold several schedules or none.

| Pattern (field) | Shows and encodes | Interaction | Why it works | Weakness |
|---|---|---|---|---|
| State words (job monitors) | One word per row: on time, late, missed, failed, paused. Late clears itself when the run starts | Filter by state | Splits "never started" from "started and failed" | Grace time needs tuning |
| Recent-run bars (workflow tools) | A bar per past run: height is run length, colour is outcome | Tap a bar | Growing run length shows before it collides | Colour alone; tiny bars |
| Rate or listed times (transit) | Frequent services are a rate, drawn heavier; sparse ones list each time | None | Under 10 to 15 minutes people think in rates | A rate hides the exact next time |
| Stem and leaf (station posters) | The hour, then its minutes; a regular interval makes identical rows | None | Dense plain text; reads as a table | Must be learned; no run length |
| Weekday letters (alarm and medication apps) | Seven letters in fixed places, chosen days filled; "every N hours" is another mode | Tap a letter | Fixed places scan down a column | Letters repeat; week start varies |
| Grouped by resource (airport stands, room lists) | Bookings under the thing they occupy, in time order; its load in the header | Fold a group | Crowded and empty resources show at once | Slower to find by name |
| Problems panel (code editors) | Issues by severity, each linked to its place; marks by the scrollbar show where | Jump; quick fix | The fix sits where the fault is | Minor warnings teach people to ignore all |
| Rule and resolved time (job schedulers) | The cadence as written beside the next times it gives | Preview | A rule is checked by its examples | Two forms of one fact |

- **Interval against weekly.** A frequent service is a rate plus the next time; a sparse one is days and times. Timetables fold a regular stretch into one note that the minutes repeat each hour.
- **Paused and skipped.** Monitors make paused its own state: nothing is counted or late. One container scheduler counts a suspended schedule's fires as missed and, on resume, runs only the latest. Sequencers keep muted apart from deleted.
- **History beside future.** The usual row: cadence, next fire, last outcome, recent runs.

## 2. One schedule's fires over a week

**Job.** Show when this schedule holds its device this week. Sub-questions: which days and times; run length, usual and slow-day; which fires are at risk; how that weekday went before; how full the device's week is.

| Pattern (field) | Shows and encodes | Interaction | Why it works | Weakness |
|---|---|---|---|---|
| Time-grid week (calendar apps) | A column per day, hours down the side; block height is length; off-hours shaded | Drag a block | A shared hour scale shows gaps | 41 px columns at 320 px |
| Step row (drum machines) | Cells on or off, grouped by beat; muted rows dimmed and hatched | Tap a cell | A rhythm reads as a pattern, not a count | Cells have no length |
| One period, drawn once (periodic railway timetables) | A repeating timetable is planned as one cycle; the share of it occupied is the capacity figure | None | Repeats add no information | Needs a cycle |
| Programme grid (television guides) | A row per channel, time across; cell width is programme length | Arrow keys | One grid for now and later | Short programmes become slivers with cut titles |
| Punch-card grid (activity charts) | Weekday rows, hour columns, a circle sized by count | Hover | A weekly habit shows at a glance | Area is judged poorly; 168 cells |
| Roster row (shift rosters) | A cell per day with a short shift code; a rule breach adds a mark | Open a cell | Seven text cells fit any width | No time of day |
| Day-part box (pill organisers) | Seven days by a few named parts of the day | Tick a part | 28 cells stand in for 168 | A meeting across a boundary is split |
| Load against capacity (project resource views) | Booked hours per period as a bar, a capacity line, the excess marked | None | "How full" becomes a length | Hides the time of day |

- **Interval, drawn.** Railway capacity guidance calls a period more than about 75 to 85% occupied fragile.
- **History and future, drawn.** Some run calendars colour past days by outcome and draw planned-only days in another style, on one grid.

## 3. Two bookings meeting

**Job.** Say, before saving, whether a booking meets another. Sub-questions: with what; on which days; by how many minutes, usual and slow-day; refused or only warned; what clears it (another time, another device); why a fire did not start.

| Pattern (field) | Shows and encodes | Interaction | Why it works | Weakness |
|---|---|---|---|---|
| Side by side or staggered (calendar apps) | Overlapping events split the day's width into columns, or stack with an offset | Drag | Overlap shows as lost width, with no key | Not by how much; one project narrowed every event of the day |
| Free/busy finder (calendar apps) | A row per person or room: busy solid, tentative hatched, off-hours shaded; a band for the proposed time | Drag the band | Hatching already means "not certain" | One release made the textures nearly alike |
| Occupation stairway (railway planning) | A train's path with the block of time it denies to others; blocks must not touch; white space is buffer | Retime | Splits the hard minimum gap from spare margin | Expert notation |
| Stand chart (airports) | A bar per aircraft on a stand's row; a late departure overrunning the next arrival is flagged hours ahead | Change stand | Warns while there is time to act | Larger buffers cost capacity |
| Float line (project bar charts) | A thin or dashed line after a task for its spare time; none means critical; negative float runs backwards, in red | None | Slack is a length on the work's own axis | Often red is the only difference |
| Uncertain interval (planning research) | Sure part solid; unsure part lighter, or a whisker with a cap, or a fade | None | Tested: lighter part or whisker for bounds; a fade for chances | Lightness steps vanish in contrast themes |
| Slots with buffers (appointment booking) | Only start times where buffer, appointment and buffer all fit are offered | Pick a slot | A clash cannot be entered | Nobody learns why a time is missing |
| Hard and soft rules (shift rosters, room booking) | A hard rule cannot be saved, or is declined; a soft one is flagged and may be overridden | Override | Two visibly different consequences | Icons differ by colour only |

- **Told before saving; the fix.** Finders list suggested times; room tools name rooms free at that time; editors underline the fault in place and offer a quick fix. Errors block; warnings do not.
- **Buffer.** Booking tools draw it as part of the block, or hide it and only filter slots.
- **Busy at fire time.** Job schedulers name the policy: run both, skip the new run, or replace the old one, with a deadline bounding the wait.

## 4. What breaks

| Case | List | Week | Meeting |
|---|---|---|---|
| 320 px, text at 200% | Cadence and next fire need a line each | Seven 41 px columns; 12 px an hour | A 30-minute tail is 6 px, a 10-minute overlap 2 px |
| Every 30 minutes | The countdown never passes 30 minutes; ten dots cover five hours | 48 marks a day merge into a stripe | If the 30-minute rule applies to every fire, nothing else can share the device; hourly leaves one legal minute. A slow run over 30 minutes meets its own next fire |
| 60 schedules | 420 day tiles are noise | One week per screen | Show only the worst pair per schedule |
| One schedule | A clear sign on every day says nothing | Fine | Nothing to meet: say so once |
| None | An example row must teach both cadence forms | An empty frame | Not applicable |
| Four on one device | Rows scatter unless grouped | Columns shrink to a quarter | Six pairs; a queued run pushes the next |
| Device offline, host silent | Next fire needs a forecast word ("will skip") or "last known" | Coming fires drawn as not expected | The outage is itself a block |
| Time zones, clock changes | Schedule's zone and viewer's, both | A day of 23 or 25 hours | A 02:30 fire may not exist, or come twice |
| No colour | Outcome dots look alike | Usual and slow-day tones merge; gradient hatching is removed | The sign must differ in outline |
| Keyboard, screen reader | Fine as a table | 336 cells: one tab stop, hundreds of key presses | Dragging needs tap and key routes; the verdict must be a sentence |

One tested scheduler ran a fixed-time job just after a skipped hour, and an interval job twice in a repeated hour; others skip. Say which.

## 5. What research says

- **Linear beats radial for a day.** In a crowd experiment with about ninety people, linear charts were faster and more accurate; finding an hour, a pair of 12-hour dials gave 30% errors, a pair of linear rows 9%. Its advice for tight space: split the linear chart into two rows. A phone experiment agreed on speed. *Controlled experiments.*
- **Position and length beat area, angle and colour.** Two bookings on one lane are a position judgment; side-by-side columns are not. *Classic perception experiments.*
- **Uncertain ends.** Of six encodings, a lighter part or a whisker served best for bounds and lengths; a fade only for chances. *Controlled experiment.*
- **Countable outcomes.** In a paid decision task on bus arrivals, dot displays brought choices to about 97% of the best possible, five points above a single time; a text range did worse. *Controlled experiment.*
- **Chance is not size.** The chance of an overrun says nothing of its length, and early overruns cascade. *Theatre-scheduling papers.*
- **Quiet the lower level.** Many lower-level alerts distracted controllers; the authors advised showing only the top level in the main view. *Simulation study.*
- **Prevent, then explain.** Guidance prefers constraints, defaults and suggestions to error messages. With 22 people, checking a field once complete beat checking at submit; checking mid-entry did worse. *Usability guidance; one small test.*

## What this suggests we try

Twelve candidates; four are marked strongest.

**Signs for Clear / Tail risk / Clash**

Each differs in outline, not only colour, and holds at 16 px.

1. **Slack number** (strongest). The gap in minutes behind a glyph that changes shape: "+25" clear even on a slow day, "±8" meets only on a slow day, "−12" usually overlaps. *Why:* float and negative float; answers "by how much"; text survives zoom, contrast themes and speech. *Fails:* many pairs; a minus may read as "early".
2. **Load line.** An upright gauge crossed by a line for the later start; the earlier run fills it: solid under the line, a hollow cap over it, or solid over it. Seven in a row make a week chart. *Why:* length reads best; hollow for the unsure end. *Fails:* where fill already means progress.
3. **Arrow and wall.** The earlier run is an arrow, the later start a wall: the arrow stops short; a dashed tip touches; the head is through. *Why:* the rule is directional; discs do not say who runs into whom. *Fails:* right-to-left scripts; a three-pixel tip.
4. **Signal arm.** A post with an arm: raised, slanted, level. *Why:* railway semaphores carry meaning by position, not colour. *Fails:* must be taught; says "stop", not "these meet".

**A schedule's week**

5. **Cycle bar** (strongest). For an interval cadence, one bar as wide as the interval: solid for the usual run, hollow for the slow-day tail, the right edge the next fire ("42 of every 60 min"). A tail past the edge means the schedule meets itself. *Why:* periodic timetables are planned on one period and its occupied share. *Fails:* weekly cadences.
6. **Day-part grid.** Seven days by four parts of the day; a cell holds the fire time and its sign. *Why:* organisers and rosters; 28 cells of 41 px at 320 px. *Fails:* an interval cadence fills every cell.
7. **Leaf table.** Hours down the side, minutes as text, a column per day group; a sign follows any leaf that meets something. *Why:* station posters and almanac tables; text reflows and reads aloud. *Fails:* no run lengths.
8. **Planned over actual.** Two rows of seven: this week's fires outlined, each above what happened on that weekday in the last four weeks ("3 of 4 started"). *Why:* step rows; run calendars; countable outcomes. *Fails:* new schedules.

**The list**

9. **Device ledger** (strongest). Rows grouped by device in fire order, devices without schedules folded into one line. Between neighbours a thin gap row states the slack: "clear by 1 h 10", or "meets by 12 min on a slow day, Tue Thu". *Why:* stand charts and theatre lists put the turnover between consecutive uses. *Fails:* interval cadences; finding by name.
10. **Problems first.** A strip of counts with shapes (clash, tail risk, skipped last night, paused) filters the list; each problem row gives its cause and one fix. Tail risks stay folded. *Why:* problem panels; the nuisance-alert finding. *Fails:* a healthy lab shows an empty strip.

**Two bookings meeting**

11. **Replay dots** (strongest). Twenty dots for the earlier schedule's last twenty runs, filled where that run would still have been going at the later start: "would have met on 3 of 20". Clear is at most two filled; Clash is more than ten. *Why:* countable outcomes gave the best decisions. *Fails:* fewer than ten past runs.
12. **Pair window.** Only the hours around the two bookings; the slack is a dimension line with its number, an overlap the same line run backwards, hatched. A fence marks the 30 minutes each side of the other fire, where the time control will not stop; under it, other devices free at that time, ranked by slack. *Why:* float lines; hard gap against margin; three hours at 320 px give 96 px an hour, not 12. *Fails:* four schedules widen it.
