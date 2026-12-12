# View-by-view research and coverage

The v02 selector uses 12 stable view IDs to match the local 12-view study:
11 product views plus the component-kit study surface. The product-level
navigation remains five destinations; detail pages and execution subviews are
drill-ins or subviews. The study picker is not proposed as a shipping
12-destination navigation.

| ID | View | Content represented in v02 | Key design/research question | Explicit limitation |
|---|---|---|---|---|
| S01 | Devices | Three invented devices: ready, in use, offline; status, app, recent health, reserve action. Twenty separate art directions remain visible here. | Can a person compare state quickly without relying on hue? Do cards and tables both fit the direction? [R02, R04] | Only three devices; reserve is a static demo action. |
| S02 | Device detail | Device identity, illustrative device frame, platform, agent, app, health, lock state, stream controls. | Does live-view state remain distinct from device readiness, and is shared-view capacity surfaced? [R01, R07] | No live capture, viewer, protocol switch, or measured fan-out. |
| S03 | Hosts | Two synthetic agents, sample heartbeat pattern, runtime, assigned devices, active work. | Are machine health and user-facing test outcomes separated? [R06] | Bars are not real telemetry; no stale-host threshold or version-drift data. |
| S04 | Builds | Four synthetic build states, 67% transfer progress, validation and checksum examples, retry/detail affordance. | Are download, validation, ready, and corrupt states distinguishable and recoverable? [R01, R02] | No source adapter, network request, checksum calculation, or WebSocket. |
| S05 | Runs / Execution | One synthetic run, six named stages, sample log, current status and cancellation affordance. | Can operators distinguish stage progress from final outcome and know what cancellation affects? [R01, R08] | No backend run, live events, permission check, or trigger submission. |
| S06 | History | Three synthetic runs with outcomes, device, sample duration/result. | Can outcomes be scanned and opened without making the whole row an ambiguous action? [R04, R05] | No pagination, filters, sorting, or actual history. |
| S07 | Scenario board | Four synthetic scenarios grouped by passed/running/failed/queued. | Does grouping improve execution understanding without hiding the individual state? [R02] | No drag/drop, test framework metadata, or real board updates. |
| S08 | Run detail | Scenario outcomes, sample stage context, evidence disclaimer, static action feedback. | Can the relationship between scenario, step, logs, and evidence be explored without inventing causal evidence? [R08, R10] | No video, screenshot, trace, device log, artifact, or real timeline. |
| S09 | Schedules | Two synthetic schedule summaries with cadence, next window, configuration, and last result. | Are recurrence and next-run meaning clear without implying a job was scheduled? | Static entries only; no timezone, recurrence editor, owner, or scheduler. |
| S10 | Analytics | Invented 8/10 sample pass outcome, seven illustrative values, separate infrastructure signal note. | Do metrics identify their population/time window, and is chart meaning available as text? [R02, R06] | No measured source, aggregation window, statistical validation, or trend claim. |
| S11 | Activity | Four invented event items with type and context. | Is each event understandable from label and context without a color-only signal? [R02] | No event stream, filtering, retention, or relative timestamps. |
| S12 | Component kit | Catalogue of 18 patterns and their research intent/screen homes. | Are shared patterns consistently named and traceable to component evidence? | A catalogue, not a shipping route or complete interactive component sandbox. |

## Information architecture check

The product mock uses five primary destinations: Devices, Hosts, Builds,
Execution, and Analytics. Activity is a chrome-level view. Device detail and
run detail are opened from a record; History, Board, and Schedules are nested
execution views. The component kit is an exploratory index, not part of the
product navigation. This preserves the local direction plan's distinction
between destinations, drill-ins, and mock-only surfaces.

## Shared sample-data contract

The same three device records and invented states are reused across all twenty
directions. Hosts, builds, runs, schedules, and events use stable neutral
aliases. Device C's unknown app detail remains “unknown” rather than being
shown as zero or blank. No company, user, repository, branch, endpoint, IP,
serial, or actual metrics are used.

## Rendering/interaction verification

The v02 page was opened in the integrated browser. A Playwright pass selected
each of the 20 directions and all 12 views in turn: **240 combinations
rendered**, each with the expected `Dxx-Syy-v02` illustration ID, with no
uncaught page errors. The component kit displayed 18 entries. This verifies
navigation/rendering only; it is not usability testing, an accessibility audit,
or real product execution.
