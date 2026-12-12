# 02 · Devices: card, table, detail and live view

Evidence and patterns, not designs. Sources are named by kind only: product documentation, public design-system guidance, usability reviews, accessibility guidelines, research papers, forum reports. A claim is only as strong as the kind of source beside it.

## 1. Device card

### The job

"Can I take this one, and for how long?" In the order people ask:

1. Which device is this, among near-identical names?
2. Is its state known now, or only last known?
3. Free until when, and what takes it then? If busy: who, since when, why, until when?
4. Is it fit for a long run: battery, heat, storage, automation server?
5. What can I do from here?

### Patterns

| Pattern (field) | Shows | Encodes | Relies on | Works because | Weakness |
|---|---|---|---|---|---|
| Door panel (room booking) | A state word, a take button, the day's slots | Colour and size for state; slots by position in the day | Tap, then pick an end time in 15-minute steps, capped at the next booking | "Until when" is answered inside the act of taking | The gap is never drawn as a length; the light is colour only |
| Withdrawn button (same) | No take button when the next booking is under 15 minutes away | Absence | Nothing | Nobody takes a slot too short to use | A missing button explains nothing |
| "Starting soon" and check-in (room displays) | A state between free and busy; an unclaimed booking is released | A third word | Check in, extend, end early | Ends ghost locks; says "free, but not for long" | One more state; needs a true calendar |
| Minutes left (shared laundry rooms) | Remaining minutes on each busy machine; an alert when it frees | A number; colour for state | Tap a busy tile; subscribe | For a busy thing, the useful fact is when it ends | The end is an estimate; overruns cost trust |
| Two-axis code (hotel room racks) | Taken or vacant and, apart from it, clean, dirty, inspected, out of order; a flag when two sources disagree; a mark for a cleaner at work, with name and start time | Two short codes side by side; an icon for a person | Filter by code; select many, set status | "Can I use it" needs both axes; no explosion of states | Codes must be learned; the holder is on hover only |
| Mine or theirs (device farms) | Free, in use by you, in use by another, maintenance, error | Words | Row click | The two kinds of busy lead to different acts | No holder name, no duration |
| Check count (cloud instance lists) | Lifecycle state and, apart from it, "2 of 2 checks passed" | A count as text | Open the row to see which check failed | Many probes, one quiet line | Says neither which nor how bad |
| Quiet until abnormal (process-control screens) | Each value as a mark on a scale with its normal band | Position against the band; colour, shape and text only for exceptions | Scanning | Dozens of values read in seconds; trouble stands out | Needs agreed normal ranges; the evidence is practitioner reports |
| One score with reasons (clinical early-warning scores) | Several vital signs scored against bands and summed, the contributors beside the sum | One number, plus small ones | Nothing | One trigger, its causes in view | A sum hides one severe value; no agreed ideal score |
| Connection apart from activity (vehicle fleet lists) | "Reporting, stale, offline, never reported" apart from "moving, idle, parked"; last report as relative and exact time; the ten longest-silent | Two words; time as text; rank by silence | Sort by last report | "We do not know" cannot pass for a known state | Thresholds are arbitrary: six minutes to two days in one product |

- **Free for how long.** Four ways: end times offered up to the next booking; a "starting soon" state; minutes left, with an alert; no take button when the gap is too short. None draws the gap as a length.
- **Lock and holder.** The holder's name with start and end on the busy face, "private" when it must not be shown; "you" told apart from "another"; a person-at-work mark with name and start time.
- **Health without five gauges.** A count of checks passed; values silent inside their band; one score with its reasons.

### What breaks

- **320 px.** One card per row fits, but a card with five events and two buttons is close to a screen tall. With text at 200% a line holds about 18 characters.
- **150 px card.** About 18 characters a line, 9 at 200%. A name, a state word and one fact fit. Gauges, an event list and two buttons do not.
- **Long names.** Cut at the end, six devices of one family read the same.
- **64 devices.** Cards are slow to search: the wanted fact sits at a different height on each, and few fit a screen.
- **2 devices.** Cards win, but two small ones look lost; filters and sorting are noise.
- **Nothing registered.** An empty grid says nothing. The next step is the content.
- **Host not reporting.** "Idle, free for 2 h" is a guess shown as a fact. A countdown keeps ticking. The battery reads as current. The take button promises what nobody can check.
- **Colour removed.** Tinted backgrounds and coloured edges vanish in forced colours. Words, shapes and line styles survive.
- **Keyboard and screen reader.** A card that is a link with buttons inside nests controls. 64 cards with three controls each is about 190 tab stops. A card with no heading cannot be jumped to.

### Research

- Cards group facts and suit browsing a few unlike items. They are worse than lists for finding one item, comparing and ranking: positions are not fixed and fewer fit. (Expert usability review; no controlled study was found.)
- A status icon needs a visible word. People predicted what an icon did 88% of the time with a label and 60% without. Labels on hover do not reach touch users. (Usability-test observations; one testing vendor's report.)
- People answer alarms in proportion to how often they prove true; where 80 to 99% need no action, answers slow. A health mark that is often amber for nothing will be ignored. (Literature review of clinical alarm studies, with clinician interviews.)

## 2. Device table

### The job

Find the devices that fit ("iOS 17, free for an hour"), compare them, act on one.

1. What do I sort or filter by?
2. Which rows are known, which only last known?
3. Can I act without leaving the row?

### Patterns

| Pattern (field) | Shows | Encodes | Relies on | Works because | Weakness |
|---|---|---|---|---|---|
| Frozen header and first column (data-table guidance) | Column names and the row's name stay while the rest scrolls | Position; a slight shadow at the frozen edge | Scrolling both ways | Context is never lost | At 320 px a long name column leaves little to scroll |
| Name first, columns by importance (same) | A readable name, not an identifier; related columns adjacent | Order | Reading across | Eyes do not travel between far columns | Importance changes with the task |
| Column priority (responsive table libraries) | Low-priority columns drop out as width shrinks; a picker restores them | Presence | A column menu | The table stays a table | Hidden columns are missed |
| Row to stacked block (web platform guidance) | Below a container width each row becomes a block: the name is its title, each value carries its column label | Position in the block | Scrolling down | No sideways scroll; it answers to its box, not the screen | Reading down a column is lost; labels must be re-attached for screen readers |
| Sideways scroll with a cut-off column (usability review) | A half-visible column at the edge | The clipped shape is the cue | Swipe | Comparison survives | About two wordy columns fit a phone; dots as a cue are missed |
| Tight rows (crowd experiment on phones) | Small cell padding; stripes optional | Density | Scanning | Measured faster | Small targets; crowding at 200% text |
| Two state columns (a test harness's device list) | The device's own state, then its allocation, then product, build, battery | A word per column | Sort or filter on either | "Free and healthy" is one filter | One more column to fit |
| One or two row actions (data-table guidance) | At most two labelled actions in the row, the rest in a menu | Words | Click | Actions stay findable | Menus hide them; repeated labels are ambiguous out of context |
| Plain table, not a grid widget (practitioner tests with screen readers) | Native rows and headers, ordinary buttons and links in cells | Structure | Table reading commands; the tab key | Headers are announced; sorting needs no grid | Many tab stops in a long table |
| Board of tiles (room racks, video walls) | One small tile per item: a code and a state sign | Colour, shape, position by floor or group | Scan, then click | The whole estate at a glance | No attribute can be compared; codes replace names |

| Layout | Wins | Loses |
|---|---|---|
| Cards | 2 to about 12 devices; a picture or a next step per device; browsing | Finding one device, comparing, ranking |
| Table | Finding by criteria, comparing, sorting; 20 to 64 devices | 320 px unless rows stack; 2 devices, where controls outweigh content |
| Dense grid | "How many are free, where is the trouble" at 64 | Long names; any fact beyond state |

### What breaks

- **320 px.** Two wordy columns fit. At 200% text, one. Sideways scroll then destroys the comparison the table exists for.
- **150 px.** No table survives; a row must become a block.
- **Long names.** A frozen name column takes most of a phone's width. Sorted by name, a family is a run of rows that differ only where the cut falls.
- **64 devices.** Fine with a frozen header, sorting and grouping by host. Endless scroll breaks row counts and keyboard use.
- **2 devices.** Six sortable headers over two rows: more control than content.
- **Nothing registered.** Headers over no rows are noise.
- **Host not reporting.** Sorting by battery mixes fresh numbers with stale ones. A stale row looks like any other.
- **Colour removed.** Stripes, hover highlight and row tints vanish in forced colours. Sort direction needs an arrow and a spoken state.
- **Keyboard and screen reader.** 64 rows with two actions add 128 tab stops. Sixty-four buttons all named "Live view" cannot be told apart in a list of controls. A frozen column can cover the focused cell.

### Research

- On phones, smaller cell padding and frozen headers made table tasks faster; stripes and row borders did not, though people preferred them. (Controlled crowd experiment: 590 people, over 14,000 trials, 28 tables.)
- Striping raised accuracy on three of eight questions and never lowered it. (Online experiment, 2,276 sessions.)
- Tables serve four tasks: find, compare, read or edit one row, act. A frozen header and first column, and a row highlight, help the first two. (Expert review with test observations.)
- An interactive grid role makes the table one tab stop and often drops header announcements. A native table can sort, filter and hold buttons, if each button's name includes the row's name. (Practitioner tests with screen readers.)

## 3. Device page and live view

### The job

"Is what I see happening now?"

1. Is the picture live, behind, frozen or lost? How old is the last frame?
2. Who has control? Can I ask for it?
3. Who else is watching?
4. What is wrong with this device, when the picture cannot say?
5. What does the page give someone who cannot see the picture?

### Patterns

| Pattern (field) | Shows | Encodes | Relies on | Works because | Weakness |
|---|---|---|---|---|---|
| Live badge with two faces (stream players) | "Live" at the live edge; a muted badge and "back to live" when behind | Fill and wording; a few seconds behind still counts as live | Click to jump | Live is told from replay without numbers | Blind to a frozen frame |
| Label and tally (broadcast multiviewers) | A name under each picture; a border, or blocks in the label: red for on air, green for next | Border colour; text for identity | Nothing | "Which one is on" reads from across a room | Colour alone; two states only |
| Picture alarms (same) | Alarms for black, frozen and missing pictures; a running clock on the wall | Words over the tile | Nothing | A machine watches for stillness, so people need not | A still scene raises a false alarm |
| Tile state (security video walls) | Connected, disabled, signal lost, no camera; "critical" under 20% of the expected frame rate | Tile colour | Nothing | Loss is caught in the corner of the eye | One user reported a frozen feed with a stuck clock that never counted as loss |
| Diagnosis on demand (same) | The stream's path hop by hop, traffic in and out | Text over the picture | A shortcut key | Detail only when asked for | Covers the picture; most users never find it |
| Corner statistics (game streaming) | Frame rate; delay split into encode, network and decode; loss, with an icon that pulses | Numbers in a corner; a pulse | A toggle | Tells "the network" from "the device" | Numbers with no verdict |
| View first, then ask (remote support) | A session starts view-only; "request control"; the other side grants | Button state | Request and grant | Control is never seized | A request can hang; one meeting tool ends it after 30 seconds |
| Border that names the controller (same) | A coloured border round the controlled screen and a sentence naming who has mouse and keyboard; a fixed key takes control back | Border plus sentence | A known key | The state sits on the thing controlled | The border means nothing without its sentence |
| One driver, many viewers (remote-control tools) | Exclusive, shared and view modes; when one takes exclusive, the rest drop to view | Icon colour per mode | Choosing a mode | Fits "one input, many eyes" | Viewers are not listed; users asked for a count in the title bar |
| Two kinds of break (video calls) | A four-level quality badge in a fixed corner; a short break keeps the picture with a small mark, a full loss replaces it | Position; level; picture kept or replaced | Nothing | No cry of wolf on short breaks; warning words only at the worst level | A picture kept through a break is a stale picture |
| Technical apart from clinical (patient monitors) | "Sensor off" is another class than "value out of range"; few priorities, each coded twice | Colour plus shape or text, and sound | Acknowledge | "No signal" is never read as "all well" | Most alarms need no action, and people stop answering |

- **Delayed, frozen, lost.** Three different facts. A signal can be present and the picture old.
- **Many watchers, one control.** Every tool found grants control on request and marks it on the picture. None lists the watchers well.
- The patient-monitor row is general knowledge of medical alarm practice, not a page read for this study. Treat it as a lead.

### What breaks

- **320 px.** A drawn phone frame spends width the picture needs. Statistics over the picture hide it; at 200% text they hide most of it.
- **150 px.** A thumbnail shows that something moves, not what. Its state must be a word under it.
- **Long names.** A switcher grouped by host lists a family as near-identical options.
- **64 devices.** A 64-option switcher needs type-to-filter.
- **2 devices.** A switcher is too much; a "next device" button does it.
- **Nothing registered.** The page cannot exist; a link to it must say why.
- **Host not reporting.** The last frame looks live. A frame-rate note that stops updating still reads "24 frames a second".
- **Colour removed.** Many people cannot tell a red tally from a green one, and in forced colours both go. A filled or hollow sign, a line style and a word survive.
- **Keyboard and screen reader.** A video has no text. Announcing every change of delay is noise; a hand-over of control that is not announced is a trap.

### Research

- When acting, some people notice a delay under 40 ms; the median threshold is 51 to 90 ms. (Laboratory detection experiment.) Players report noticing from about 85 ms and tolerating up to about 600 ms. (Survey of over 240 players, self-reported.) So 180 ms is felt by whoever controls the device. A watcher has nothing to compare it with and cannot see it at all.
- 0.1 s feels instant, 1 s keeps the train of thought, 10 s loses attention. (Long-standing interaction guidance built on older laboratory work.) These are natural steps for "live", "behind" and "frozen".
- Signal present is not picture fresh. (One user's forum report about a camera system; a single case.)
- Live video with no sound needs at least a label that names it; the test is to hide the picture and ask if its purpose is still clear. Real-time text about the same thing is a suggested alternative. (Web accessibility guidelines.)

## What this suggests we try

Ten candidates. ★ marks the three strongest.

1. ★ **Free-time bar** (card, table). A bar from now to midnight: solid while the device is free, then a notch with the time and the schedule's name. In the table every bar shares one axis, so the longest gap is the longest bar; a busy device's bar starts hollow and turns solid where its run usually ends. *Why:* every booking tool gave the gap as clock times or a missing button; none drew it, and lengths on one axis are compared more accurately than figures (classic graphical-perception experiments, recalled, not re-read). *Fails:* schedules every few minutes (all notches); a silent host (no bar may be drawn); a 150 px card.
2. **Quiet health line** (card, table). One grey line, "5 of 5 in range". When a value leaves its band the line names that value only: "Hot, 41°. Storage 3% free." *Why:* check counts, quiet-until-abnormal screens, alarm research. *Fails:* no normal band per model; slow drift stays hidden; "no reading" must never count as "in range".
3. **Holder strip** (card, page). A hatched strip along the top of a busy card: who or which run, since when, why, and the usual end. "You" has its own wording. *Why:* room panels put organiser and times on the busy face; remote-support tools put the controller's name on the controlled screen. *Fails:* long holder names at 150 px; labs that want holders private.
4. **Tell me when** (card). On a busy device the main button is "Tell me when free", beside the expected end. *Why:* laundry tiles; it ends polling. *Fails:* poor estimates of run length; notifications refused.
5. **Stale rows apart** (table). Rows of a silent host leave the sort order and gather under a dashed heading: "host-east: no report for 14 min. Values are last known." Bars and countdowns are removed. *Why:* fleet lists keep connection apart from activity and rank by silence. *Fails:* most hosts silent; a device looked for by name has moved.
6. ★ **Stem and tail** (names). The list finds the words its names share. A family prints its stem once as a group heading; each row shows its tail whole ("Pro Max · east-3"). Ungrouped, a name wraps to two lines before it is cut, and is cut in the middle, never losing its last word. *Why:* public design-system guidance agrees on wrapping first and on a middle cut when names start alike; reading research finds first letters matter most and last letters help; tooltips fail keyboard, touch and speech users. *Fails:* names that differ in the middle; two identical devices, which need a host or serial tail; the full name must still reach a screen reader on every row.
7. ★ **Frame age line** (live view). Under the picture, never over it: a sign and a word driven by the age of the last frame: "Live", "Behind 2 s", "Frozen for 14 s", "Lost at 14:02". Beside it, the device's clock next to the viewer's. *Why:* signal present is not picture fresh; a watcher needs a verdict, not milliseconds; the 1 s and 10 s limits give the steps. *Fails:* a device resting on a still screen looks frozen unless the capture's heartbeat, not the pixels, is judged; clocks out of step.
8. **Control border** (live view). The picture's border says who has the input: solid with a tab, "Run 4821 is in control. You are watching"; double for "You are in control"; dashed for nobody. "3 watching" opens the names. A watcher's one input control is "Ask for control", which gives up after 30 seconds. *Why:* broadcast tally; the border-with-sentence of remote support; view first, then ask. *Fails:* line styles too fine at 320 px; watchers' names may be private; a holder who walked away.
9. **Screen in words** (live view). Beside the picture, a text twin kept current: the device's name, the frame-age word, and the run's present step ("step 12 of 40: tap Sign in"). Only a change of state is announced. *Why:* the accessibility guidelines ask for a label and suggest real-time text; the step log is that text. *Fails:* no run going; chatter if every step is spoken.
10. **Screen wall** (page, small labs). Up to twelve small live pictures, each with its name tail and state word under it and its control border round it. *Why:* multiviewers label and tally every picture; two cards look lost on a wide page. *Fails:* 64 devices; phones; a picture is no status for someone who cannot see it.
