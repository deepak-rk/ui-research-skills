# Mobile Hub UI review and visual-sample research

**Prepared:** 2026-12-03  
**Deliverable:** [`mockups/ten-visual-samples.html`](./mockups/ten-visual-samples.html)  
**Status:** exploratory. [`guidelines.md`](./guidelines.md) remains binding; [`direction-plan.md`](./direction-plan.md) remains proposed.

## Source-material privacy

The supplied reference screenshots are treated as confidential. They informed only broad interaction patterns (such as keeping operational status beside the relevant list); no organization, product, person, host, repository, URL/IP, branch, run/build identifier, device model, or observed metric is reproduced. Prototype data is synthetic and uses neutral aliases. The screenshots are not embedded or redistributed.

## What this is

Ten visual directions applied to a **shared, navigable app prototype**, not ten workflows or ten small theme swatches. Each direction keeps the five top-level destinations—Devices, Builds, Execution, Analytics, Hosts—and the same illustrative lab data. The prototype also includes device and run drill-ins, four execution views (Live, History, Board, Schedules), a device stream concept, and a theme toggle. Palette, type, density, readout hierarchy, and table/card treatment vary by sample.

The existing [`direction-studies.html`](./mockups/explorations/direction-studies.html) offers ten broad metaphors. This gallery instead compares complete visual systems across the shared product shell and several representative screens. It is an interactive visual artifact, not a workflow specification or implemented product.

## Review findings

### Strong foundation

- [`guidelines.md`](./guidelines.md) clearly owns decisions, prioritizes operational state and accessibility, and does not let the mockups silently become implementation requirements.
- [`direction-plan.md`](./direction-plan.md) has a specific visual lineage and a coherent screen shell: 1340px frame, compact fleet bar, five top-level destinations, readouts, no persistent sidebar, device cards, and a new table alternative.
- The skill's final-quality checklist is unusually explicit about type, status, contrast, touch targets, responsive screenshots, reduced motion, and AI-dashboard clichés.
- Existing explorations carry product-specific signals (host identity, stale agents, multi-view, device health, build verification) rather than generic dashboard decoration.

### Comparison with the five full-app references

| Reference  | Strongest visual idea                                                     | Constraint for Mobile Hub                                                                   | What this gallery adds                                                                                          |
| ---------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Blueprint  | Cyanotype/whiteprint engineering sheet and device-as-object treatment     | Highly authored and diagrammatic; may compete with routine fleet scanning                   | Keeps representative device/build/run fields central while testing a shared app shell and responsive tables     |
| Broadsheet | Light-first editorial hierarchy and a distinctive paper-like reading mode | Editorial type is expressive, but device inventories need fast column comparison            | Tests a neutral data-led light alternative without turning the entire app into a publication                    |
| Console    | Sidebar, command palette, and terminal drawer                             | Sidebar and multiple command surfaces differ from the planned five-item top nav             | Retains a shared five-destination shell and exposes detail as drill-ins                                         |
| Instrument | Host channel strips, mono readouts, and machine-room specificity          | Host-first instrumentation risks underweighting device discovery, builds, and test outcomes | Applies a consistent information architecture across all five destinations                                      |
| Terminal   | Command-first navigation and amber phosphor identity                      | Amber is adjacent to a functional smoke/warning status in the current vocabulary            | Keeps command-inspired action styling as one candidate and tests alternatives without reassigning status colors |

This comparison does not imply the reference explorations are deficient; each has a strong single metaphor. The gallery's deliberate point of difference is controlled comparison: one shared app and data model across ten visual treatments, with the original five-destination information architecture preserved.

### Tensions to resolve, not hide

1. **Current guideline versus proposal:** the binding guidelines use indigo and Inter; the proposed Bench direction uses amber and IBM Plex Sans. The skill explicitly says an existing design system overrides its defaults, so the current-guide sample is included as a control rather than silently discarded.
2. **Accent versus status:** Bench's amber is close to smoke/warning yellow. The direction plan leaves this open for a contrast/status test. Samples 2, 6, and 9 retain the proposed warm accent in different treatments; none settles the token decision.
3. **Small readout versus dominant metric:** Bench specifies 18px readouts; the skill proposes one much larger dashboard number. Samples 2, 4, and 10 contrast a readout row, a band, and a dominant number. This should be decided by device-finding usability, not screenshot novelty.
4. **Palette recommendation versus variety:** the skill maps developer tools to Tidelog and data-heavy admin screens to Tidelog or Halden. I did not force in palettes whose own documented best-fit is food, healthcare, events, or consumer booking merely to make ten different colorways. Repeated palettes are intentional; later samples test layout treatment, not new brand systems.
5. **Status colors are functional exceptions:** the skill excludes success/warning/danger/info from the 3-color brand budget, but still requires icon/mark plus text. Every sample keeps explicit state text; color alone is never the meaning.
6. **60/30/10 is a design heuristic, not a usability standard.** The source skill itself marks its evidence as synthesized/unverified. Treat surface-area ratios as a visual constraint to inspect, not empirical proof of quality.

## Ten samples

| #   | Sample        | Palette / font basis                    | What changes                                           | Assessment                                                                                             |
| --- | ------------- | --------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| 1   | Carry-forward | Current indigo / Inter                  | Familiar, balanced baseline                            | Control for adoption cost; retains the binding guideline's identity.                                   |
| 2   | Bench         | Warm near-black / amber / IBM Plex Sans | Terminal-like actions, readout row, status-first table | Closest to the proposed direction; amber/status adjacency remains an open risk.                        |
| 3   | Tidelog       | Midnight / mint / Geist                 | Dark-first system and larger availability signal       | Strong developer-tool fit in the skill's project mapping; mint must remain functional, not decorative. |
| 4   | Open Ledger   | Stone / Klein Blue / Manrope            | Open light surfaces and prominent readout band         | Strong data-heavy alternative; verify dense table contrast and the dark remap.                         |
| 5   | After Hours   | Halden dark remap / Manrope             | Compact matrix and denser status scan                  | Tests dark data density without a mechanical color inversion.                                          |
| 6   | Paper Test    | Warm paper / IBM Plex Sans              | Card-first devices and state/action pairing            | Tests whether a softer surface suits prolonged fleet work; keep status contrast explicit.              |
| 7   | Quiet Signal  | Achromatic system / Geist               | Flat hierarchy; semantic status colors carry hue       | Tests whether restrained chrome improves scan clarity without hiding controls.                         |
| 8   | Raster        | Cool neutral / blue / Geist             | Compact operator table and dense matrix                | Tests high-density scanning for larger inventories; requires a real-width and zoom check.              |
| 9   | Device Shelf  | Warm terminal / IBM Plex Sans           | Console-inspired physical-device cards                 | Tests handset cues and action grouping against row comparison.                                         |
| 10  | Signal Room   | Stone / Klein Blue / Manrope            | Large primary readout and asymmetric layout            | Tests strong availability hierarchy without a wall of KPI tiles.                                       |

These are ten related design directions, not ten unrelated product architectures. Some share a palette intentionally so layout and hierarchy can be compared independently. All sample data is illustrative, not product telemetry.

## Deep-research implications

### Palette and type

For the UI skill's own decision table, a mobile device testing platform fits **developer tool / data-heavy admin**, so Tidelog or Halden are the documented candidates. Tidelog provides dark-first neutral surfaces with Mint as its one loud hue; Halden offers a quiet stone/graphite neutral base and Klein Blue. The plan's amber is retained as a proposal sample because it is already a deliberate project direction, not because it is the skill's default. Use one UI family per sample; the system-mono exception is limited to machine identifiers and values.

### Shared shell and density

The five destinations match [`AppShell.tsx`](../../frontend/src/app/AppShell.tsx): Devices, Builds, Execution, Analytics, Hosts. The prototype keeps this shell and navigates to device/run details and Execution's Live, History, Board, and Schedules views without turning them into extra top-level destinations. This respects the direction plan's separation between destinations and drill-ins. Tables have a horizontal overflow path and Devices has a card alternative; this prototype is not a substitute for validating production behavior at narrow widths, zoom, or forced colors.

### Data presentation

The device examples retain state, device/model, OS, host, run history, and one action, consistent with the direction plan's proposed table. `Unknown` and `Never run` stay distinct; a missing signal is not a zero. The primary metric is “18 available of 24” in every sample so typography and layout choices stay comparable.

## External research

These sources inform interaction, data-table, and accessibility constraints; they do not prove that a particular palette or layout is usable.

- W3C, [WCAG 2.2 Contrast (Minimum), 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) — 4.5:1 for ordinary text and 3:1 for large text, with defined exceptions.
- W3C, [WCAG 2.2 Non-text Contrast, 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) — meaningful UI component states and graphical objects need 3:1 against adjacent colors; thin strokes can look fainter than their nominal CSS ratio.
- W3C, [WCAG 2.2 Focus Visible, 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) — keyboard-operable UI needs a mode with a persistent visible focus indicator; that indicator is also subject to non-text contrast.
- W3C, [WCAG 2.2 Target Size (Minimum), 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) — 24 × 24 CSS px minimum target size or a defined spacing/equivalent exception; 44px is a comfort target, not this AA threshold.
- W3C, [WCAG 2.2 Focus Not Obscured (Minimum), 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) — keyboard-focused components must not be entirely hidden by author-created content.
- IBM Carbon, [Data table guidelines](https://carbondesignsystem.com/building-blocks/core/components/data-table/guidelines/) — provides column headers, optional toolbar controls, sorting, row selection/actions, expansion, and consistent row sizing; these patterns support the prototype's table toolbar and explicit columns.
- Grafana, [Dashboard best practices](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/) — distinguishes USE signals for hardware utilization/saturation/errors from RED signals for service rate/errors/duration; useful when deciding which device-lab metrics belong together.
- Appium, [Appium in a Nutshell](https://appium.io/docs/en/latest/intro/) — Appium separates Core, platform Drivers, language Clients, and Plugins; the target-platform driver changes setup and compatibility, so toolchain state belongs beside device inventory.
- Playwright, [Trace Viewer introduction](https://playwright.dev/docs/trace-viewer-intro) — useful reference for evidence sequencing in later run-detail design.

The standards inform measurable interaction and contrast checks; Carbon, Grafana, Appium, and Playwright provide product-pattern examples, not standards. None validates these exact colors or proves the prototype is usable. The skill's 60/30/10 color ratio remains a heuristic, not evidence of usability.

### Prototype contrast spot-check

I checked computed colors across all 10 directions in both themes (20 direction/theme pairs). Minimum observed contrast was 13.7:1 for primary interface text, 6.78:1 for muted text, 4.70:1 for the primary action label, 5.30:1 for visible device statuses and the app-bar warning, and 5.52:1 for the fleet indicator. Accent-to-workspace focus color was at least 4.04:1; the inverse app-bar focus color was at least 13.7:1.

These are targeted spot-checks of the rendered prototype, not a WCAG conformance audit: they do not cover every text/background pair, forced-colors mode, browser rendering, zoom, or user testing. Re-run a complete contrast review before adopting any sample.

## Recommendation

Keep **Tidelog (sample 3)** as the strongest skill-aligned candidate and **Open Ledger / After Hours (samples 4–5)** as the data-heavy alternative. Keep **Bench (sample 2)** in the shortlist because it follows the direction plan and is already locally coherent. Do not select by aesthetic preference alone: compare screen captures, exact contrast calculations, and operator task results before promoting a direction into `guidelines.md`. The clickable prototype has not established usability or accessibility conformance.

Before any visual system is adopted:

1. Validate both themes at 375, 768, 1280, 1440, and 1920px, plus forced colours and 200% zoom.
2. Compute every text, control, status, accent, and focus pair against the exact rendered surface.
3. Check accent area and the one-big-number hierarchy at realistic fleet size; do not infer quality from the 60/30/10 ratio alone.
4. Test device discovery with operators at 24+ devices and record time-to-find, wrong-device selection, and whether stale/offline states are understood.
5. Resolve amber versus smoke in the real status contrast test before changing tokens.

The visual samples are research artifacts, not implementation proof or usability-test results.

## Twenty-direction gallery extension

The separate [`twenty-art-direction-gallery.html`](./mockups/twenty-art-direction-gallery.html) expands the comparison to twenty complete treatments of one synthetic device-inventory task. The first ten retain the previously explored Terminal, Instrument, Blueprint, Broadsheet, and Console lineage alongside five additional concepts. The next ten are original proposals; they do not replace the ten full-app samples or the component-blend study.

| #   | Direction   | Visual structure                                                            | Question and trade-off                                                                   |
| --- | ----------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 11  | Dispatch    | Devices grouped into explicit Ready, In use, and Offline lanes              | Does state-first grouping speed the next action, or make cross-device comparison harder? |
| 12  | Observatory | Radial capacity field paired with a fully labelled register                 | Can spatial context add orientation without hiding exact inventory values?               |
| 13  | Docket      | Formal, numbered equipment records with stamped states                      | Can archival cues improve trust without slowing everyday scanning?                       |
| 14  | Switchboard | Agent and device ports joined by clearly synthetic assignment traces        | Can topology be expressive without implying physical routes or replacing a list?         |
| 15  | Monolith    | One ready device gets a typographic hero; remaining inventory stays present | Does an unusually strong primary action help, or overemphasize one resource?             |
| 16  | Commons     | Warm, generous resource cards framed as a shared lab                        | Does a community tone clarify shared ownership while keeping state precise?              |
| 17  | Factory     | Numbered machine bays with explicit status lamps and labels                 | Can equipment metaphors orient operators without inventing telemetry?                    |
| 18  | Logbook     | Ruled, indexed inventory records without fabricated event times             | Can a record-like treatment feel dependable without implying a false chronology?         |
| 19  | Beacon      | High-contrast, large-label scan with text and redundant state symbols       | Does stronger legibility work across modes without making every element shout?           |
| 20  | Mosaic      | Asymmetric featured-ready tile plus compact secondary device cards          | Does a composed grid improve recognition, or weaken side-by-side comparison?             |

These are not twenty workflows: all directions keep the same three devices, the same Ready / In use / Offline states, the same synthetic app and health values, and the same reserve eligibility. The visual system changes; the task and evidence do not.

### Additional primary-source research

- W3C, [WCAG 2.2 Target Size (Minimum), 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) — specifies a 24 × 24 CSS-pixel minimum or defined alternatives; 44px is a comfort target, not the AA threshold. The gallery keeps primary actions at least 40px high and avoids tightly packed controls.
- U.S. Web Design System, [Table](https://designsystem.digital.gov/components/table/) — describes tables as a way to organize and compare structured information; its semantic examples reinforce explicit column and row headers.
- GOV.UK Design System, [Table](https://design-system.service.gov.uk/components/table/) — recommends tables for comparing and scanning information and distinguishes them from page-layout grids.
- IBM Carbon, [Data table guidelines](https://carbondesignsystem.com/building-blocks/core/components/data-table/guidelines/) — documents selection, toolbar, row actions, expansion, and sizing as data-table patterns rather than purely decorative treatments.

The additional references broaden the evidence beyond one product's visual language. They inform interaction constraints, not a purported worldwide survey or an endorsement of any direction. The gallery is still a hypothesis set: browser checks do not substitute for operator research, complete contrast auditing, forced-colors review, or usability testing.

### Gallery action contrast spot-check

The enabled `Reserve` label was checked in dark and light mode across all twenty directions against its computed foreground and nested `background-color` layers. The minimum was 4.56:1 (Observatory, light). Field Kit's light action initially fell below 4.5:1 on its raised button surface; the accent was darkened, bringing that label to 4.93:1. This narrow automated check does not cover every text, status, focus, decorative-image, forced-colors, or zoom combination and is not a WCAG conformance audit.
