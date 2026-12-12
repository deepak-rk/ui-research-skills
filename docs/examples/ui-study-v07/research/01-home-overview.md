# Home overview picture: research notes

About thirty pages were read: documentation, trade summaries of standards, papers, encyclopaedia entries. Sources are described, not named. Thin spots: bed boards, lifts and seat maps rest on abstracts; warehouse and yard views were not reached.

## 1. The job

"Can I run something now, is anything wrong, and what is about to need a device?" Under five seconds, for 2 devices or 64.

- **Free now?** A count, then which ones.
- **Wrong now?** Offline devices; silent (not reporting) or hot hosts.
- **Needed soon?** Time until a free device is taken, or a busy one freed.
- **Where?** Host, then port.

A picture can spend position once. Those already drawn spend it on host (sky chart, glasshouse, honeycomb, weather cards), clock time (dial, studio session), urgency (sonar) or a list (departures board). Untried: position as state, as run stage, as port order; and a picture that stays quiet unless something is wrong.

## 2. Overview patterns in neighbouring fields

| Pattern (field) | Shows, and how | Interaction | Why it works | Weakness |
|---|---|---|---|---|
| 1. Analog indicator bank (process plant) | A pointer per value against a shaded normal band; grey unless abnormal | None | In-band pointers read in two seconds | Needs a defined normal; poor for on/off states |
| 2. Profile or polar shape (plant, flight deck) | An axis per value, scaled so normal is a regular polygon | None | A dent is seen before it is read | Needs three axes; helps only when the shape matches the question |
| 3. Annunciator panel, "dark" flight deck | Fixed engraved windows: dark normal, lit abnormal, flashing new; a master lamp rolls up | Acknowledge; lamp test | Fixed places; silence means well | Dark may mean normal, unpowered or a dead lamp |
| 4. Host map, rack view (data centre) | A cell per machine in grouped blocks; fill colour is a metric | Hover for name | 10 or 10,000 in one square | Colour only; "no data" not documented |
| 5. Public status page | A row per component: name, state word, day bars; the banner takes the worst state | Hover a day | Text first; fixed order | Bars colour only; phones get 30 days, not 90 |
| 6. Dispatch board, factory stack lamps | Short unit codes under a status; lamps in fixed stack order | Keyboard commands | Column or lamp position is the state | Needs short codes; one legend gave symbols to two of eight states |
| 7. Bed board, ward whiteboard | A row per bed in room order; hand-made marks | Walk past; write on it | Public, always on; row is place | A row per item; electronic copies hid notes and held more errors |
| 8. Parking guidance | A count at each decision point; a lamp over each bay | None | The count decides, the lamp confirms | Red and green only; a failed sensor shows a stale "free" |
| 9. Seat map, well plate, chess diagram | A coordinate grid; state by fill or figure; letters and numbers on the edges | Pick a cell; arrow keys | A short address per item; 96 or 384 cells; black ink suffices | Names need an index; image-only maps fail screen readers |
| 10. Meter bridge (mixing desk) | Identical strips; meter length is level; a latching lamp says "clipped since you looked" | Scan the tops | An outlier breaks the line; the latch keeps a missed moment | Narrow strips lose labels |
| 11. Kitchen ticket rail | Tickets in arrival order; header grey, yellow, red with age; overflow count | Bump to clear | First place is the next action | Urgency colour only; nothing about capacity |
| 12. Lift hall indicator | One number, one arrow, a lit button, one chime up and two down | Press once | One question; sign, number and sound | Nothing about the fleet |

- The patterns that scale pin each item to a fixed place (3, 4, 7, 9) and roll state up where a decision is made (3, 5, 8).
- Position does the work in 1, 3, 6, 7, 9 and 11. Colour alone carries state in 4, 8, 11 and the bars of 5, and names sit behind hover in 4: neither is open to us. Motion only flags what is new (3).
- Patterns 1 to 3 assume normal is boring. Our "idle" is what people look for, so it must stay findable while quiet.

## 3. What breaks

- **320 px wide** (288 px of content). Accessibility guidelines let a diagram keep two dimensions but not push the page sideways. Hold: 5, 7, 8, 12 (text); 9 at eight 32 px cells, above the 24 px minimum target. Break: 10 (strips under 5 px), 2 (spoke labels), 4 (hover).
- **440 px box.** A circle fills 79% of its square and gives its middle to the number; a grid fills it all: 64 cells at 48 px. Break: 7 (64 rows need 2,300 px).
- **Names of 25 to 35 characters.** One name at 11 px is 180 px, 40% of the box. Map readers in one study preferred an eighth of the area under labels: by our arithmetic ten names at 440 px, four at 288 px. At 200% a name wraps by itself. Names belong in rows (5, 7) or an index (9); a picture can label only exceptions.
- **64 devices, 8 hosts.** Hold: 3, 4, 8, 9, 12; 5 with groups collapsed. Break: 1, 2, 7, 10. Overflow: 6, 11.
- **1 host, 2 devices.** Hold: 5, 6, 7, 8, 11, 12. Look broken: 2 (no polygon), 4 and 9 (two cells in a frame for 64), 10.
- **Nothing registered.** Fixed slots (3, 9) can show empty places, but "all dark" also reads "all well". Needs words, and a sample of each sign: a lamp test.
- **One host silent.** Worst case: a stale "free" (8). 3 cannot tell silent from normal; 5 uses a grey bar; counts (8, 12) hide it unless a second line says how many are unknown. Fixed slots (9) and state columns (6) hold: the place stays, its outline changes.
- **No colour.** Break: 4, 8, 11, the bars of 5. Hold: 1 (position), 2 (shape), 3 (lit, place, word), 7, 9, 10, 12. Contrast themes override colours, drop gradients and shadows, and do not adjust drawings: state must sit in outlines, shapes and text.
- **Keyboard, screen reader.** Break: hover-only (4, the bars of 5) and image-only maps. Hold: lists (5, 7); a grid (9) with one tab stop, arrow keys, a jump to the next free cell, a full name per cell. Chess records a whole position in one line of text; a sentence per host does the same.

## 4. What perception and human-factors research says

- **One feature pops; two do not.** A mark differing in one basic feature (hue, tilt, size, closure, flicker) is found within a quarter second among any number. A two-feature target is searched mark by mark at 40 to 50 ms: three seconds for 64. So "wrong" and "unknown" each need a feature no other state has. Hue disturbs shape, not the reverse: operator displays keep normal grey. A change made during a glance away is often missed. (Vision experiments in a tutorial review; process-industry guidance.)
- **Position and length beat angle, area and colour** for amounts, which rules out treemaps for equal units. Colour is harder to tell apart on small or hollow marks. (Classic and controlled experiments.)
- **About five shapes.** Accuracy falls as shape classes are added; some sets drop under 50% at ten. Under six, mixed filled and open shapes did best (91%). Five states should differ in fill class, not outline. (Online scatterplot experiments; not our task.)
- **Four at a glance.** Up to four items need no counting; each further one costs 300 ms. Equal small clusters restore the speed, as tallies and bead frames do. (Cognitive psychology.)
- **Normal looks boring.** In one simulator study operators caught trouble before any alarm in 5 cases of 10 on grey overview displays, against 1 of 10 on colourful ones. (Second-hand, in vendor documentation: indicative.) The price: a dark lamp may be normal, unpowered or dead. (Pilot training material.)
- **Floods.** Over ten new alarms in ten minutes, operators miss or ignore them; one or two is sustainable; an alarm must need action. (Alarm standards, via a trade journal.) A silent host is one item, not eight.
- **Labels** must be legible, tied to their feature, clear of others and ranked. A leader line settles a clash but weakens the tie; the lowest-ranked label is dropped. Readers preferred a label above its point. Names, an open set, suit only text. Zooming out changes the symbol: mapmakers select by importance, merge, and swap many marks for a few typical ones. They do not shrink. (Cartography summaries; a study of several hundred readers; designer interviews.)

## What this suggests we try

All candidates share one sign set, differing in fill class: idle an empty outline, smoke ringed, in use filled, offline crossed, unreachable dashed with a question mark and never counted as free. Each is one tab stop with arrow keys; each host has a one-sentence text form.

### Port tray (strongest)

A sample tray. A host is a lettered row; a device is a well at its port number, so each has a short address such as B4. A silent host's row is dashed. The big number sits in the corner cell.

**Why:** fixed places (3, 9); black-ink states; grid keys.
**Copes:** two devices are two large named wells; 64 fit 288 px at 32 px each; names in an index by address.
**Fails:** needs a stable slot per device; ragged when hosts differ; no time.

### Counting frame (strongest)

A bead frame. A host is a rod, a device a bead. Idle beads rest left in fives, smoke beads ringed in the middle, in-use beads right; offline beads hang crossed below; a silent host's rod is dashed, its beads hollow. The big number heads the left side.

**Why:** position and length are judged best; fives are counted at a glance; no colour needed.
**Copes:** one rod with two named beads; eight rods of eight 28 px beads fit 288 px; names on focus and in the list.
**Fails:** a bead moves with its state, so no device has a fixed place; no time.

### Quiet board (strongest)

A host is a plain bar: name, "6 of 8 free", an hour of heartbeat ticks. A device is drawn only as an exception (offline, unreachable, running, needed within 30 minutes): a flag on the bar with sign, state word and full name. Idle and smoke devices are tallies in the count. The big number stands above.

**Why:** normal looks boring; labels by priority; ten names fit, 64 do not; one flag per cause.
**Copes:** two devices are both named; 64 give eight bars and a few flags.
**Fails:** forty runs pile flags up; "which idle one?" needs the list.

### Waterline

A line for now. A host is a group of bars, a device a bar. Idle rises as far as it stays free; in use hangs as deep as its run has left; smoke is a ringed stub, offline a cross on the line; under a silent host the line is dashed. The big number sits above the line.

**Why:** length from a shared baseline; "needed soon" without a timeline.
**Copes:** two wide named bars; past 24 devices one bar per host (free up, busy down); leader lines for the three shortest free bars.
**Fails:** 64 bars are under 7 px wide; needs run-length estimates.

### Signal masts

A host is a mast of five lamps in fixed order: idle at the foot, then smoke, in use, offline, unreachable. A device is one of the count in a lamp; a lamp at zero is dark. The big number totals the bottom row.

**Why:** fixed lamp position (6); dark for zero (3); counts where decisions are made (8).
**Copes:** one mast is a whole sign; eight of 30 px fit 288 px; no names.
**Fails:** never says which device; no time.

### Stage lanes

A run's life, left to right: a ready pen, six stage stations, side pens for smoke, offline and unreachable. A host is a letter on a token; a device is a token where it stands now; one that overstays gains a heavy outline. The big number is on the ready pen.

**Why:** position as stage (11); the unreachable pen stands apart.
**Copes:** with two tokens empty stations shrink to ticks; 64 tokens of 24 px wrap; on a phone lanes become rows; names only in a lane of one or two.
**Fails:** a quiet lab leaves six stations empty; no host grouping.

### Host shapes

A host is a five-point shape: processor, memory, disk, heartbeat, share of devices usable. Normal is regular; trouble is a dent. Devices are not drawn: five signs with counts sit under each shape, the free count inside it, the big number above. A silent host is a dashed outline.

**Why:** regular shape for normal (2); one design repeated.
**Copes:** one host is one large shape with two devices named beneath; eight sit in two rows, without device names.
**Fails:** finds wrong hosts, not devices; shapes help only when they match the task.

### Hall indicator

No fleet is drawn. The big number is the picture; an arrow says whether it will rise, fall or hold within 30 minutes, and one line names the next change. A host is a small lamp beneath, dashed when silent. Devices are five signs with counts.

**Why:** one question, one sign (12); honest for a small lab.
**Copes:** the same at 2 and at 64; one name, free to wrap.
**Fails:** no "where" or "which"; the arrow needs trustworthy run lengths.

**Why these three.** Port tray keeps every device in a fixed place and still fits a phone. Counting frame makes the free count seen, not read, and one heading gives every bead its state word. Quiet board alone carries full names and a word beside every sign.
