# 07 · Shell and breadcrumbs, status signs, states, forms, phone

Evidence and patterns only. No screens are designed here.

**How it was done.** About forty searches and twenty pages read: public design-system guidance, the web accessibility guidelines, usability-lab reports, human-factors tables, and manuals for ship, flight-deck and control-room displays. Sources are described by kind, never by name. Rows marked * rest on general knowledge of the field, not on a page read this round.

## 1. Shell and breadcrumbs

**Job.** Say where the person is and what sits beside it, and reach a related object in one or two moves.
**Sub-questions.** Which of eleven places is this? Which object, and whose? What is next to it? How do I get back to my list with its filter? What did I open last?

| Pattern (field) | Shows | Relies on | Works because | Weakness |
|---|---|---|---|---|
| Sibling menu on a crumb (code editors, file managers) | Pressing a crumb lists everything at that level; typing filters | A stable tree; a key that focuses the trail | Sideways moves with no trip up and down | Thousands of siblings; easy to overlook |
| Collapse from the middle (public design systems) | Root, a "…" menu, the current item | The ends carrying most meaning | One rule for any depth; never wraps | The hidden middle is often the link wanted; full-name tooltips fail on touch |
| Middle-cut label (file managers) | "Checkout regr…run 2038" | Identity sitting at the tail | Keeps the number that tells siblings apart | Guidance allows one cut label per trail |
| Two-line trail (one design system) | Ancestors on a small line; the current item below as the page title | Title equals last crumb | A long name wraps as a heading | Costs height |
| Previous and next with position* (mail, issue trackers) | "3 of 12", arrows, J and K keys | Remembering the list and filter the person came from | Review loops never return to the list | Live re-sorting changes "next"; a deep link has no list |
| List beside detail (mail; platform layout guidance) | The list stays and the detail opens next to it; one pane when narrow, selection kept | Width; an address per detail | A sibling is one press away | Three columns with a sidebar; "back" differs between one pane and two |
| Recent and pinned* (editors) | The last few objects, and pinned ones | Per-person memory | People return to the same few things | One more nav group; stale pins |
| Scoped palette (keyboard-first tools) | Recents first; a top result across kinds; kind prefixes | Recall of names | Flattens the tree | Unseen by newcomers; weak on a phone |
| "You are here" marker (wayfinding research) | Position and facing on an overview aligned with the view ahead | Alignment | In experiments, misaligned maps cause wrong turns | Overhead for regulars |

A breadcrumb shows hierarchy, not history; guidance says not to mix them. A run has four parents (device, host, schedule, build), so no single trail answers "how do I get to that device from this run". Transit interchange signs meet the same problem by listing, at each node, every line a person can change to.

## 2. Status signs

**Job.** Make any of about thirty states readable at a glance, the same way on every page, without colour.
**Sub-questions.** Fine, busy, waiting, failed or off? Does it need me? Is this the mark I saw elsewhere? Is the mark itself fresh? What is the worst thing in this group?

| Pattern (field) | Shows | Relies on | Works because | Weakness |
|---|---|---|---|---|
| Outline carries the class (road signs) | The outline says warning, order or information before the content is read; one outline is kept for the most critical sign alone | Few classes, strictly reserved | The class survives distance and a view from behind | Regions differ; classes are learned |
| Base plus modifiers (garment care labels) | Five base shapes; dots for level, bars for gentler, a cross for "do not" | A small grammar | Dozens of signs from few parts; one mark for negation | Small modifiers vanish; unreadable without the key |
| Several channels, one message (sea marks) | Colour bands, top-mark cones and light rhythm each name the same compass quarter; 3, 6 or 9 flashes follow a clock face | Each channel sufficing alone | Night, ice or distance can remove any one | Needs training |
| Arrangement, not colour (railway position lights) | Rows of like-coloured lamps at angles that copy the old signal arm | Readable geometry | Same by day and night; safe for colour-blind drivers | Angles blur at 12 px |
| Tile sequence (control-room annunciators) | Fast flash when new, steady once acknowledged, slow flash if it cleared unseen; the first alarm of a burst marked apart | Time used as a code | Separates new, seen, came-and-went and root cause | Blink holds 2 to 4 codes and must be stoppable |
| Grey until abnormal (process-control displays) | Normal is grey; an alarm adds a shape, a colour and a priority number beside the value | Restraint | The abnormal stands out; priority reads without colour | Never says "all is well" |
| Shape per severity (public design systems) | Circle fine, triangle warning, diamond critical, a glyph inside; a group shows its worst member | One published set | Learned once; a shape never appears in two colours | Covers severity, not lifecycle or freshness |
| Object symbol with modifiers (ship-tracking displays) | A triangle per vessel: small when dormant, marked when selected, flashing when dangerous, crossed when its signal is lost | One base per object | "Selected" and "lost" combine with any state | Stacked modifiers clutter |
| Tear-off tag (mass-casualty triage) | Colour, word and strip position for each category | Three channels | Works across languages | An untorn tag means both "least urgent" and "not yet assessed" |

Weather plots make the distinction the tag misses: a cross in the sky-cover circle means the sky could not be seen, which is not an empty circle (clear sky).

## 3. Empty, loading, error and "not reporting" states

**Job.** Say whether what is on screen is live, old, loading, absent or broken, and what can still be done.
**Sub-questions.** Live, old or missing? Empty because nothing exists, because of my filter, or because it failed? Loading or stuck? Whose side failed?

| Pattern (field) | Shows | Relies on | Works because | Weakness |
|---|---|---|---|---|
| Quality flag with a reason (industrial data exchange) | Each value is good, uncertain or bad, with a reason: last known value (link failed, value kept, age from its time stamp), no value, not connected, source stopped updating | The server stamping every value | Old, missing and never-connected are separate facts | Too many reasons for casual readers |
| Remove, do not freeze (flight decks) | Invalid data leaves the screen; a cross covers the instrument | Wrong data costing more than none | Nobody acts on a frozen number | Throws away the last known value |
| Coast, then lost (radar and ship displays) | When updates stop: a "predicted, not measured" symbol, then a "lost" mark that stays until dismissed | Time thresholds | Ageing has visible steps | Thresholds are arbitrary |
| "As of" beside the thing (offline guidance) | A time next to the content; a page banner only when most content is affected; whose side failed; what still works | A time stamp per item | Greying everything reads as "disabled" and is colour only | Times everywhere are noise |
| Live or timetable (transit boards) | Live predictions and scheduled times look different | A worded label | In a survey of 214 riders, 65% knew the board was live | Silent fallback to the timetable costs trust |
| Hold new items (news feeds) | A "5 new" pill; rows arrive on request | Buffering | Content does not move under the reader | The list is knowingly out of date |
| Wait indicator by length (usability guidance) | Nothing under 1 s; skeleton or spinner up to 10 s; progress with an estimate beyond; never a skeleton for a process such as an install | Knowing the likely wait | No flicker; long waits get an end | Small studies conflict; in one with 136 people the skeleton felt longest |
| Typed empty states (design systems) | First use, no results, all done, failed; each says what, why and what next | Knowing the cause | Each cause needs a different action | "All done" and "nothing yet" look alike; "no permission" is rarely covered |
| Cache first, queue writes (offline-first apps) | Old content at once, swapped when fresh; a change made offline looks pending | A cache and a queue | Fast and resilient | A failed refresh looks current; a queued "stop" arriving late is dangerous |

Across these fields the three blanks differ. Unknown gets a cross or a question mark. Stale keeps the value and adds its age or a "predicted" symbol. Never measured is an untouched slot, and the triage tag shows that the slot needs words of its own.

## 4. Forms, dialogs and toasts

**Job.** Let a person commit a change knowing what will happen, and recover when it was wrong.
**Sub-questions.** What happens if I press this? Can I undo it? What is wrong, and how do I fix it? Did it work? Where is the message if I missed it?

| Pattern (field) | Shows | Relies on | Works because | Weakness |
|---|---|---|---|---|
| Undo window with soft delete (mail, file bins) | The action happens; "Undo" for a set time; the item waits in a bin | The server keeping the old state | No interruption; catches slips a dialog misses | No help for effects in the world, such as a stopped run |
| Naming dialog (dialog guidance) | The object, the consequence, verb buttons, focus on the safer one | Rare use | A real second look | Routine use trains automatic dismissal |
| Type the name (admin consoles) | A field that must match the object's name | Rarity | Forces reading | Slow; routine if overused |
| Two-step button (automation tools) | The first press turns the label into the question | A short delay before a second press counts | No dialog; focus stays put | A double press fires it; the new label shifts layout |
| Hold to confirm* (phone system dialogs) | A ring fills while the button is held | Steady hands | Hard to do by accident | Shuts out tremor; needs a keyboard path |
| Late errors, early praise (validation practice) | An error on leaving a field, cleared the moment it is fixed; empty fields judged on submit; impossible input flagged at once | Field-level rules | No scolding in mid-typing | Server-side failures still arrive late |
| Check page before commit* (government forms) | Every answer listed, each with a "change" link | Multi-step forms | Meets the rule that data changes be reversible, checked or confirmed | One more step |
| Plan before apply* (infrastructure tools) | What will be created, changed and removed, with counts | A dry run on the server | Consequences are read before commit | Long plans go unread |
| Result in place (a public design system that discourages toasts) | Success appears on the object; failure in a lasting banner | The object being on screen | Nothing timed to miss | Banners pile up |

Toast timing in platform guidance runs from 4 to 10 s, longer with an action. One toolkit no longer times out a toast that carries an action.

## 5. Phone layout

**Job.** The daily check and one urgent action, with one thumb, inside a minute, on a poor connection.
**Sub-questions.** Is the lab fine now? Did last night pass? Is anything waiting for me? Can I stop or restart from here? Can I trust this on a train?

| Pattern (field) | Shows | Relies on | Works because | Weakness |
|---|---|---|---|---|
| Visible bottom bar (platform guidance) | Three to five labelled places | A short list | In one study phone users used navigation in 57% of cases when it was hidden, 86% when part was visible | Eleven places do not fit; "more" hides seven |
| Thumb-zone action (touch research) | The main action low on the screen, often in a fixed strip | One-handed grip | About half of observed phone use was one-handed; corners were least accurate | Grips vary; a fixed strip can cover the focused control |
| Priority columns (table guidance) | Name, state and one figure; the rest on tap | Ranking the columns | Rows stay scannable | Comparing across rows is what a table is for |
| Table in its own scroll box (accessibility guidance) | Two-way scrolling inside the box only | The exception for data tables | Keeps comparison | Columns off-screen go unseen |
| Bottom sheet (usability guidance) | A short task over the page, with a close button; Back closes it | Brief content | Keeps context | Stacks badly; low on the screen is not always reachable |
| Pull to check now* (feeds) | A manual refresh on top of live data | A gesture | Reassures; resets the age | Needs a button for keyboard and screen reader |
| Quiet when normal* (flight decks, control-room overviews) | Only the abnormal, plus one line that the rest is fine | Trust in the monitoring | The daily question fits one screen | Quiet looks like "not reporting" |
| Glance surface* (widgets, watch faces) | One figure, one sign, one time | Background refresh | Nothing to open | Refreshes rarely, so it must show its age |

## 6. What breaks

| Condition | What fails | Hits |
|---|---|---|
| 320 px wide, text at 200% | A line holds about 18 characters. One device name (24) wraps, so a four-crumb trail cannot exist; only "back to parent" and a wrapping title survive. Five labelled buttons need about 700 px; five icon-only buttons fit but lose their words. "Unreachable" beside its sign fills two thirds of the width, so a table keeps one column | Shell, status, phone |
| Eleven items, small laptop | Eleven rows of 40 px, four group labels and a header need about 650 px; a 768 px screen shows about 640. The last group scrolls away. At 200% zoom a 240 px sidebar takes over a third of the page | Shell |
| Forced colours | Fills and shadows go: an accent bar drawn as a background, the tint of a selected row, skeleton blocks, the lift of a toast, the dimming behind a dialog. Signs take the text colour, so only shape separates them. "Selected" needs a border, an outline or a glyph | All five |
| Colour-blind users | About 8% of men confuse red with green; amber and green can merge too. Two signs of one shape collapse into one | Status |
| Keyboard | A live re-sort moves or removes the focused row. Deleting a row from a dialog leaves focus nowhere; guidance sends it to the opener or, failing that, the next logical item. A toast's action vanishes before Tab reaches it. Fixed bars cover the focused control | States, forms, phone |
| Screen reader | A toast is spoken once and cannot be read again. Alert-level messages cut off speech. A region refreshed every 5 s chatters. Signs need names; "updated N s ago" must stay silent | Status, states, forms |
| Slow or broken connection | A skeleton with no time-out. An optimistic "stopped" that rolls back. "Updated N s ago" still counting while every fetch fails. A queued destructive action that fires late | States, forms, phone |

## 7. What research and standards say

| Finding | Rests on | Applies to |
|---|---|---|
| Recognition beats recall: show siblings, recents and options | Usability heuristics; memory research | Shell |
| Code a state by shape, colour and word together | Process-control display guidance; human-factors handbooks | Status |
| Upper limits for codes on one display: 10 to 20 shapes, 4 to 11 colours, 5 to 9 line styles, 3 to 5 sizes, 2 to 4 blink rates. Untrained people hold about seven levels of one dimension. Design systems advise five or six status kinds in a view | A human-factors comparison table; identification experiments; design-system guidance | Status |
| Crowding limits small pictograms most; unlabelled icons vary widely in recognition | A legibility study; usability-lab reports | Status, shell |
| Targets: 24 by 24 px or equal spacing; 44 by 44 px at the stricter level; 9 to 10 mm was enough for thumbs | Web accessibility guidelines; a lab study | Phone |
| At 320 px nothing may scroll sideways except a data table, whose cells must still reflow; cut text needs a way to the whole | Web accessibility guidelines | Shell, phone |
| Validate on leaving a field and clear on fix; early errors harm | Practitioner tests and lab observation; no controlled trial found | Forms |
| A time limit must be removable, adjustable or extendable unless the same information is available elsewhere; auto-updating content counts as a time limit | Web accessibility guidelines | Forms, states |
| Status messages must reach assistive technology without moving focus; fixed content must not fully hide the focused control | Web accessibility guidelines | States, forms, phone |
| Attention to a repeated warning falls from the second showing; changing its look slows the fall; real stakes raise compliance | Brain-imaging and eye-tracking studies; an online replication with 1,236 people | Forms |
| Hidden navigation is used less and slows tasks: 39% slower on desktop, 15% on phones | One unmoderated study, 179 people, six sites | Shell, phone |
| Skeletons are not proven faster; stable layout is the dependable gain | Small conflicting studies | States |

## What this suggests we try

Fourteen candidates, none in the set already drawn. Four are marked **(strongest)**.

**Shell and breadcrumbs**

1. **Sideways crumbs.** Every crumb opens its siblings, each with its sign, and typing filters. The last crumb carries previous and next arrows and "3 of 12", following the filtered list the person came from. *Why:* sibling menus in code editors; recognition over recall. *Fails when:* there are thousands of runs, or a deep link has no list behind it.
2. **Title trail.** One small line of ancestors, collapsing from the middle; under it the full name as a wrapping page heading. On a phone the line becomes "back to" the parent. *Why:* the one-cut rule, the two-line trail, reflow. *Fails when:* height is scarce.
3. **Exits row.** Under the heading, the object's other parents and children as links with their signs: a run lists its device, host, schedule and build. *Why:* a run has four parents; interchange signs list every change. *Fails when:* long names at 200% turn the row into a column.

**Status signs**

4. **Ten-sign grammar (strongest).** The sign gives the class and the word gives the rest. No object type puts two of its words on one sign, and a sign means the same class on every page.

   | Sign | Class | Words |
   |---|---|---|
   | Hollow ring | Waiting its turn | queued, pending |
   | Ring with a dot | Being checked or made ready | smoke, preparing, verifying |
   | Half disc | Working | running, in-use |
   | Solid disc | Fine | idle, online, enabled, clear, passed, done, verified |
   | Flat bar | Set aside on purpose | skipped, cancelled, paused |
   | Triangle | At risk | tail risk |
   | Diamond | Could not; the cause lies outside | broken, blocked |
   | Square with a cross | Failed; someone must act | failed, error, mismatch, clash |
   | Broken ring | Known to be disconnected | offline |
   | Question mark | Not known | unknown, unreachable |

   *Why:* ten is inside the shape limit and no object type uses more than six; outline-as-class from road signs; no shape in two colours. *Fails when:* at 12 px the three rings sit side by side. That needs a test.
5. **Three blanks (strongest).** Unknown is a question mark. Stale is the last sign or figure kept in brackets with its age: "[in use] 14 min ago". Never measured is a short dotted line that says "not yet". Zero is always the digit. Hollow and dashed are not used: hollow already means waiting, and dashes would pass for the broken ring. *Why:* quality flags, the weather-plot cross, the untorn tag. *Fails when:* brackets widen a narrow cell or read as "selected".
6. **Changed-since mark.** A sign that changed class since this person last looked carries a corner notch until opened. If it failed and recovered unseen, the notch says so. The first failure of a burst on one host is labelled "first". *Why:* annunciator sequences. *Fails when:* a wall screen has no "person who looked".

**States**

7. **Ageing ladder (strongest).** A silent host ages in three worded steps set by its own reporting interval. Late: signs unchanged, age shown. Last known: signs in brackets, not counted as free. Lost: after a day its rows fold into one line that stays until it returns or is removed. On return, what changed is flagged. *Why:* coast-then-lost displays; quality reasons. *Fails when:* a host flaps between steps.
8. **Steady list.** Live figures change in place. Rows never arrive, leave or re-sort under the pointer or the focus; arrivals wait behind "4 new runs" and a changed order is offered as "re-sort". *Why:* a row that shifts under the pointer can stop the wrong run; focus-order and time-limit rules. *Fails when:* nobody touches the screen, so a wall mode must opt out.
9. **Honest heartbeat.** The live note has four worded states drawn with the grammar's own signs: live, paused by you, retrying ("not updated since 12:41, next try in 8 s"), stopped ("try now"). It stops saying "updated" when a fetch fails. *Why:* offline guidance to say whose side failed; the transit finding. *Fails when:* one host's data fails and the rest is fine.

**Forms, dialogs and toasts**

10. **Reversibility ladder (strongest).** The guard follows what can be taken back. Reversible (delete a schedule): do it, keep it in a bin, show a lasting "Undo" strip. Not reversible, one object (stop a run, restart a device): a two-step button that states the loss ("Stop: 26 scenarios get no result"). Rare and wide (remove a host): type its name. *Why:* habituation studies; undo-first guidance. *Fails when:* the server cannot keep deleted things, or a schedule fires inside the undo window.
11. **Result in place.** No toast carries anything that must be read. Success shows on the object, flagged "just added" and announced politely; failure stays as a banner with the form's values intact; both land in the activity list. *Why:* toast timing, focus and re-reading problems; the time-limit exception needs the information elsewhere. *Fails when:* the result is on another page.

**Phone**

12. **Morning answer.** The phone home is one sentence and one list: "9 of 12 devices fine, 2 need you, 1 host silent since 02:10", then only the exceptions, each with its one action. *Why:* quiet-when-normal overviews; glance surfaces. *Fails when:* there are twenty exceptions, or the sentence omits its age.
13. **Two-line rows.** Every table becomes rows: name, sign and word; then one figure picked by a "sort by" control, with its age. A tap opens the rest in a sheet with previous and next. *Why:* priority columns keep comparison on one figure; reflow. *Fails when:* two figures must be compared.
14. **Unsticking action.** The page's one action sits in a strip above the bottom bar. With enlarged text, an open keyboard or a covered focus, it drops into the page flow. *Why:* thumb-zone studies; the focus-not-hidden rule. *Fails when:* two bars take a fifth of a short screen.
