# Mockups

Self-contained HTML — no server, no build step. Open any file directly in a browser.

**Source of truth for visual decisions remains `docs/ui/guidelines.md`.** Nothing in this folder is a decision until it is folded in there. The proposal that came out of this work is `docs/ui/direction-plan.md`.

```
mockups/
  app-bench.html          the proposal
  ten-visual-samples.html ten full-app visual directions
  twenty-art-direction-gallery.html twenty identities, one device-inventory task
  ten-component-blends.html component options and ten structural blends
  explorations/           the six candidates it was built from
  earlier/                pre-direction work
```

The [versioned full-app research package](../../ui-research-package/README.md)
preserves the prior twenty-direction gallery and expands it into 240
direction/view illustrations. It is a separate exploratory artifact; the
mockups below remain in place.

| File                                                                       | What it is                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`../../ui-research-package/README.md`](../../ui-research-package/README.md) | Twenty art directions × twelve views, component/screen research, immutable version convention, and a complete illustration registry.                                                                                                                            |
| **`app-bench.html`**                                                       | **The synthesis, and the current proposal.** Terminal's ground, Instrument's content layer without its side pane, Console's device card, a card ⇄ table toggle, and a five-item nav. Built to `docs/ui/direction-plan.md`.                                   |
| [`ten-visual-samples.html`](./ten-visual-samples.html)                     | Ten interactive visual systems applied to a shared Mobile Hub shell, with Devices, Hosts, Builds, Execution views, Analytics, and device/run drill-ins. Exploratory and non-binding. Research and rationale: [`../research-notes.md`](../research-notes.md). |
| [`twenty-art-direction-gallery.html`](./twenty-art-direction-gallery.html) | Twenty complete visual identities—including Terminal, Instrument, Blueprint, and ten new proposals—applied to the same synthetic device-inventory task. These are art directions, not separate workflows; exploratory and non-binding.                       |
| [`ten-component-blends.html`](./ten-component-blends.html)                 | Separate component-level follow-up: 18 components, four options each, ten structural blends, 12 navigable screen concepts, research map and skill review. It does not replace `ten-visual-samples.html`.                                                     |
| `explorations/app-terminal.html`                                           | Command-line-first, JetBrains Mono, amber phosphor. Nav items are commands.                                                                                                                                                                                  |
| `explorations/app-instrument.html`                                         | Mono-first, hosts as channel strips, occupancy timeline, per-host meters.                                                                                                                                                                                    |
| `explorations/app-blueprint.html`                                          | The lab as engineering sheets — cyanotype dark, whiteprint light. Devices drawn to scale.                                                                                                                                                                    |
| `explorations/app-broadsheet.html`                                         | The lab as a paper of record. The only light-first direction. Fraunces throughout.                                                                                                                                                                           |
| `explorations/app-console.html`                                            | Sidebar, command palette, terminal drawer. Manrope + JetBrains Mono.                                                                                                                                                                                         |
| `explorations/direction-studies.html`                                      | Ten candidate identities on one screen each. The decision aid that produced the rest.                                                                                                                                                                        |
| `earlier/before-after.html`                                                | The reconciliation plan's before/after for the nine areas it changes. Predates the direction work.                                                                                                                                                           |
| `earlier/screens.md`                                                       | The written screen inventory (Aug 2026). Still the best plain-text list of what each screen must contain.                                                                                                                                                    |

## What the app mocks cover

Twelve screens, so the directions compare directly:

`devices` · `device` · `hosts` · `builds` · `runs` · `history` · `board` · `run detail` · `schedules` · `analytics` · `activity` · `kit`

**Twelve screens is not twelve nav items.** The mocks' tab strips are a mock convenience; the shipping nav is five destinations — see `direction-plan.md` §2.1. `app-bench.html` shows this correctly: five primary items, then a dimmed, labelled group of drill-ins and sub-tabs so the mock can still reach everything.

Each screen mixes three sources and says which is which at the bottom:

- **Built today** — what `frontend/src/features/` actually renders.
- **Planned** — what `docs/reconciliation-plan-2026-11.md` adds (board, schedules, preflight stage, errorClass, activity log).
- **Observed** — what the reference app's own screens showed, recorded in that plan's §10 and on page 7 of `docs/accountability-2026-11.html`.

All ship light and dark; the toggle is in the chrome.

## Bracket actions

Every direction shares one action vocabulary: a mono verb in square brackets, coloured by **the state the action produces** — `[ reserve ]` idle-green, `[ stream ]` run-blue, `[ install build ]` warn-amber, `[ force release ]` fail-red. The hue is never the only signal; the verb carries it too.

Only the container varies, which is the quickest way to feel the directions apart:

| Direction             | Container                                                                         |
| --------------------- | --------------------------------------------------------------------------------- |
| Terminal / Instrument | flat bracketed text on the ground                                                 |
| Blueprint             | boxed plate with registration crops; the primary's hard shadow **sinks** on press |
| Broadsheet            | no box — an ink rule that thickens 1px → 3px on hover                             |
| Console / Bench       | tinted chip with a radius and a keybind                                           |

## Type

One interface family per direction, three weights, plus mono for machine text. No family from the deny-list in `../reference/world-class-ui-skill.md` §6.2 is used.

| Direction  | Interface                        | Machine text        |
| ---------- | -------------------------------- | ------------------- |
| Terminal   | JetBrains Mono                   | — (mono throughout) |
| Instrument | IBM Plex Sans                    | IBM Plex Mono       |
| Blueprint  | Bricolage Grotesque (opsz 12–96) | system mono         |
| Broadsheet | Fraunces (opsz 9–144)            | system mono         |
| Console    | Manrope                          | JetBrains Mono      |
| **Bench**  | **IBM Plex Sans**                | **JetBrains Mono**  |

## Accent strategy

The status vocabulary in `frontend/src/lib/status.ts` already owns green, yellow, orange, blue, red and grey, which leaves almost no collision-free accent slot. Each direction answers that differently:

- **Terminal** — amber phosphor, re-tuning the status set around it.
- **Instrument** — brass, phosphor green reserved for live signal.
- **Blueprint** — achromatic; the ground carries the identity, so every hue on the sheet is data.
- **Broadsheet** — plum, on structure only, never in a status position.
- **Console** — iris, with one documented gradient per screen.
- **Bench** — amber, confined to chrome, focus rings and the single primary, never beside a status swatch. The alternative (moving `smoke`) is the open decision in `direction-plan.md` §5.

## What these deliberately do differently from the reference

- **Six stage segments, not four.** The reference showed pulling / cache / install / executing; our model adds `queued` and `collecting` and names install `preflight`.
- **Failure is an `errorClass`, not runner prose.** `device_offline` and `test_assertion` have different owners; a raw string cannot be filtered or counted.
- **No "sync all agents" button.** The reference has the screen and no mechanism behind it. We show version drift and stop there until agent self-update exists (reconciliation plan §9 item 11).
- **"Unknown" is never rendered as "absent" or 0%.** A verify that could not run, a scenario that never ran and a transfer with no measurement all read as a dash.

## Data handling

Reference screenshots are treated as confidential source material. They inform only broad interaction patterns; no organization, product, user, host, repository, URL/IP, branch, run/build identifier, device model, or observed metric is carried into the mockups. All examples use synthetic data and neutral aliases. The screenshots are not embedded or redistributed.
