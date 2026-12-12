# v07 design record

The rules this study follows, so a later version does not drift. v07 keeps every rule of v06 and adds four ideas, thirteen component ideas and a second sample lab; what is new is marked "v07". Source: `docs/ui/reference/world-class-ui-skill.md`. Where that skill and `docs/ui/guidelines.md` disagree, the study follows the skill; the guidelines stay binding for the real frontend until a direction is adopted.

## One rule for ideas

An idea may change three pictures and its tokens. Nothing else.

1. The home screen's picture.
2. The sign for clear, tail risk and clash.
3. The shape a run is drawn in.

It may not rename a screen, a state or a status. A check fails if an idea's lists use any word other than Clear, Tail risk and Clash.

The panels beside the home picture (the big number, "Needs attention", "Running now", "Next fires") are written once, in `dial.js`, and every idea uses them. An idea cannot word them differently.

## Two sample labs (v07)

The five ideas from v06 run on v06's sample lab, unchanged, so they draw exactly what they drew in v06. `checks/same-as-v06.mjs` compares every screen and state of each of them with v06, the HTML character for character and the picture pixel for pixel.

The ideas new in v07 load `assets/lab-real.js` straight after `core.js`. It swaps in a lab in the shape the product really has: a run and a schedule each have one device; a schedule fires every N minutes or weekly at a time on chosen days; the hub refuses two schedules on one device less than 30 minutes apart; a run has six stages; a failed run says whether the tests, the lab or the setup failed; a device is free, being checked, in use, offline or unreachable; device names are long model names, several alike. A shared screen asks `REAL` only where the two shapes differ.

## Three colours and one font, per idea

Every other colour is mixed from these with `color-mix()`. Raw values are in `assets/tokens.css` only.

| Idea | Main (60%) | Second (30%) | Loud (10%) | Font | State colours moved |
|---|---|---|---|---|---|
| Observatory | night sky | starlight | polar blue (or aurora teal) | Geist | none |
| Greenhouse | glass at dusk | lime-wash white | leaf green | Fraunces | "passed" is the leaf green |
| Hive | dark wax | pale wax | honey | Outfit | warning moves to burnt orange, so it is never the honey |
| Sonar | deep water | pale foam | sea green | IBM Plex Sans | "passed" is the sea green |
| Weather station | evening sky | cloud white | sun yellow | Figtree | warning moves to orange, so it is never the sun |
| Well plate (v07) | bench graphite | lab white | cobalt | Atkinson Hyperlegible Next | none |
| Abacus (v07) | aubergine | bone | turquoise | Nunito | none |
| Signal box (v07) | maroon | enamel cream | signal yellow | Overpass | warning moves to orange, so it is never the yellow |
| Control room (v07) | graphite | pale grey | magenta | B612 | danger moves toward orange, so it is never the magenta |

Each idea has a light theme with the same roles swapped. In light themes the accent, warning and danger are darker so they pass contrast on sunken surfaces.

One derived token is new in v06: `--mark-passed`, the fill of a passed bar or cell in a run shape. It is the weakest mix of ink into the panel that still reaches 3:1 in every idea and theme (48%).

Each v07 font comes from its subject: Atkinson Hyperlegible Next keeps B and 8, I and 1 apart, which an address like B8 needs; Nunito's rounded ends echo beads; Overpass is a signage face; B612 was drawn for cockpit screens. B612 has two weights only, 400 and 700, so in Control room the 500 of the shared app falls back to 400 and its 600 to 700.

Signal box's yellow is close to Weather station's sun. The two are told apart by their grounds (maroon against evening blue), fonts and pictures; if both were ever adopted, one would move.

Greenhouse and Sonar use a green accent on a dark ground. The skill warns that "near-black with acid green" is overused. Both are kept because the colour comes from the subject (leaves, a sonar screen), the ground is tinted (not black) and the green is soft.

## Type, space, shape

- Sizes: 12, 14, 16, 18, 20, 24, 30 px, and 64 px for the one big number. Three weights: 400, 500, 600.
- Spacing: 4, 8, 12, 16, 24, 32, 48, 64 px, through tokens.
- Radius by role, and by idea: Sonar is nearly square, Weather station is the roundest.

## How big a home picture is

- Observatory's home picture is 440 px wide at most, as in v04. Both of its faces use that size.
- Sonar's scope is the same 440 px. Hive's comb is 470 px. A hero picture is not made larger than this without being asked: a 613 px dial was tried and was too big.
- Greenhouse's glasshouse fills its panel, up to 760 px. It holds twelve plants with two lines of label each.
- v07: Well plate's plate and Signal box's line are 440 px at most. Control room's board is 480 px at most, because its flags carry full device names and wrap inside it; its bars are drawn 480 units wide for that reason. No new picture is enlarged beyond that.
- A picture is drawn for the width of its box, not scaled down to it. `picW()` in `core.js` gives the width; the drawing picks its layout and sets its text size from it.
- Text inside a picture lands at 10 px or more on screen at every width. The drawing sets the size in its own units (`--fs`, `--fsb`).
- The lines that make up an instrument (rings, bezel, ticks, hand) keep their weight on screen however small the drawing is.
- A picture shorter than the column beside it sits in the middle of its panel.

## How a picture copes with a larger lab

- Nothing about the lab's shape is fixed when the page loads. Hive's frames, Sonar's sectors and the dial's rings are worked out each time the picture is drawn.
- A picture never draws one label over another. Sonar leaves a code out when it has no free place. The dial draws a ring per host when a ring per device would be too close to read, and takes the host counts off the hand when they would touch.
- Where a picture cannot cope, that is written down as a number (README, "How far each picture stretches"), not hidden.
- v07: Well plate wraps a host with more slots than fit across on to a second row with the same letter (12 slots a row on a desktop, 9 on a phone). Signal box wraps a siding's tokens on to more rows. Control room folds a host's flags past four into one line ("and 6 more: in use"). A picture never shrinks its marks under a 24 px pitch to make them fit.
- v07: a long name in a picture is cut in the middle and keeps its last words ("Android…12 Pro Max"), because names in one family share their start (`midCut` in `worlds-v07.js`). The full name is always in the mark's sentence and in the list under the picture.

## Rules kept

- One primary action per screen. One big number per screen, in the lit panel.
- The big number is the number you can act on. A device on a host that has stopped reporting is not counted as free.
- Status is a sign and a word. The three schedule states differ in shape as well as colour in every idea.
- A mark in a run shape differs by shape as well as colour: a failed Hive cell is cracked, a failed seedling is withered, a failed star carries its number, a failed bar carries a dot beyond its end.
- A state that means "we do not know now" is drawn grey and dashed in every idea, and its words say "last known".
- A disabled control has its reason beside it. Destructive actions ask first and name the thing.
- Every picture has a twin in words: each node, arc, plant, cell and blip is a link with a full sentence for a screen reader, and the lists under each home screen repeat it.
- A key under a picture is made of pictures, not of disabled buttons, and its swatches are hidden from a screen reader; the words beside them say it.
- Live data never steals focus: a picture is not redrawn while something inside it has focus.
- Text reflows at 200% on a 320 px screen. Buttons and statuses wrap; they never push the page. A figure in a table stays on one line, and the table scrolls in its own box.
- Every home has the same four states besides "with data": one agent stale, first run, loading, hub not answering. Each idea draws the first two in its own picture.
- v07: every device can be reached from every home page by a link whose name says its full name, in the picture or in the list under it. A picture that does not draw every device by name (Abacus, Signal box's depot, Control room's tallies) has a list under it that does.
- v07: a component idea is off by default. With every switch off, the five v06 ideas are byte-identical to v06.

## Forced colours

Forced colours (contrast themes) replace backgrounds and remove shadows. Three rules:

1. **Chrome follows the system.** Panels, buttons and tiles get a system-colour border. What is pressed, selected or current gets an outline, because its background is gone.
2. **Data keeps its fill.** A drawing keeps its own colours there, and so does data drawn with boxes: the hours of the day, heat cells, stacked bars, timeline blocks, past-fire dots, skeleton loaders, seed trays. In those a fill is the data.
3. **The theme follows the system palette.** Because drawings keep their colours, the light or dark theme has to match the page behind them. In forced colours the theme is taken from the system and the theme button is hidden.

v07: the new run shapes are data drawn with boxes too (the readout, the bead rods, the journey tape, the lamp panel) and keep their own fills; so do the component drawings (the free-time bar, the pace band, the replay dots, the silence ruler, the noise band). Control room's flags keep their colours, and a lit window in its lamp panel gets a double frame, so lit and dark differ there without a fill.

Bars and Hive cells in a run are the exception to rule 2. Each state is mapped to system colours by hand, so the states stay apart at full contrast:

- Bars: passed hollow, failed solid with its dot, could not run hatched, skipped dashed.
- Hive cells: capped solid, failed solid with a crack, could not run hollow with a dot, skipped dashed.

## Exceptions, and why

| Rule in the skill | Exception | Reason |
|---|---|---|
| No looping animation | Sonar's sweep moves one sector when a host answers | It is a state change, not a loop: no answer, no movement. It is off under reduced motion. |
| No looping animation | Skeleton shimmer and the live-log cursor | Loaders, shown only while loading or live. |
| No gradients | A two-stop gradient inside one hue on the verdict banner | The page's one signature element; text passes contrast at the strong end. |
| No gradients | Hatching on timeline overlaps, on an offline device's timeline row and on a "could not run" bar | A second cue besides colour. |
| No gradients | The moving band of the skeleton loader | It is what makes a loader read as loading. |
| Spacing from the scale only | 1 to 3 px gaps inside data graphics (bars, dots, cells, meter marks) and between an icon and its label in the phone tab bar; a 2 px nudge that lines an icon up with the first line of its text | Gaps between marks and optical alignment, not layout spacing. |
| Raw colour only in the token file | One hex per page in the `theme-color` meta tag | A meta tag cannot read a CSS variable before scripts run; the script then sets it from the token. |
| `outline` must not be removed | Removed on nodes, arcs, plants, blips and Hive cells | Each has its own focus mark drawn in the picture, because an outline is clipped or boxy on these shapes. |
| `outline` must not be removed | In forced colours, removed on a bar that could not run or was skipped | There the outline is the bar's decoration, replaced by a border. The focus outline is stated again after it. |
| Targets of 24 × 24 px | The arcs of the dial are thinner | The lists under the dial link to the same runs and schedules at full size. |
| Targets of 24 × 24 px | The device nodes on the dial's hand are 16 px across | "On the hand now", under the dial, lists the same devices as chips. |
| Marks reach 3:1 | Range rings and ring tracks are fainter (2:1 or less) | They are gridlines. A device's band or ring is also in its sentence, and in the lists. In forced colours they are drawn in the system's grey. |
| Marks reach 3:1 | "Not started" marks in a live run are faint | Placeholders for what has not happened; the count in the header says how many. |
| Every device labelled | On a crowded Sonar scope some blips have no code | One code over another reads as neither. The blip still opens its device and names it to a screen reader, and the device is in the lists. |
| Text in straight lines | Sonar's host names run round the bezel | It is the one place a name fits for any number of hosts. On the lower half the path is reversed, so a name is never upside down. |
| One font | Five fonts across five ideas | One per idea. A product would ship one idea. |
| One font | Nine fonts across nine ideas (v07) | Still one per idea; v07 adds four. |
| Three weights: 400, 500, 600 | Control room uses 400 and 700 (v07) | B612 ships those two only. The 500 of the shared app falls back to 400 and its 600 to 700. |
| `outline` must not be removed | Removed on Well plate's wells, Abacus's beads, and Signal box's tokens, trains and queued runs (v07) | Each draws its own focus ring in the picture (a halo, or the train's frame in the focus colour), because an outline is boxy on a round mark and clipped inside a drawing. |
| No gradients | Hatching on a test that could not run in Lamps and in the journey tape, and on the booked part of the free-time bar (v07) | A second cue besides colour, as on v06's "could not run" bar. |
| Spacing from the scale only | The 6 px gap after every fifth bead on a rod, and the 2 to 3 px gaps between marks in the new run shapes and component drawings (v07) | Gaps between marks; the gap after a fifth bead is what makes fives countable. |
| A home picture is 440 px at most | Control room's board is 480 px at most (v07) | It carries full device names in its flags; they wrap inside it rather than being cut. |
| Every state shown is real | Signal box's "A run held at a station (preview)" (v07) | No run in the sample is held, so the state is shown as a preview with an invented delay, and says so, like Hive's large lab. |
| Every device labelled in the picture | Abacus's beads, Signal box's depot tokens and Control room's tallies carry no names (v07) | Names of 25 to 35 characters cannot sit on a bead or a tally. Each mark that is a link says the full name to a screen reader, and the list under each picture names every device in full. |

## Known tensions with `docs/ui/guidelines.md`

| Guidelines | v06 | To settle if adopted |
|---|---|---|
| Accent `#5e6ad2` (indigo) | a different accent per idea | Pick one idea, then one accent. |
| Inter or Geist | Geist in Observatory; other fonts elsewhere | Compatible for Observatory. |
| Near-black neutral canvas | a tinted canvas per idea | One line in the token file. |
| Eight fixed status colours | three state colours plus the accent | Fewer hues, more reliance on sign and word. |
