# UI direction plan — "Bench"

**Status:** proposed, 2026-11-29. Supersedes the five exploratory directions in `docs/ui/mockups/` once accepted.
**Lineage:** Terminal's ground + Instrument's content layer (without its side pane) + Console's device card + a table view that none of the five had.

This is the direction that becomes the real `tokens.css`. Nothing here is binding until it is folded into `docs/ui/guidelines.md`.

---

## 1. What is taken from where, and why

| Layer | Taken from | What exactly |
|---|---|---|
| Ground & palette | **Terminal** | Warm near-black ramp (`#0a0a0a / #121211 / #1a1a18`), amber phosphor accent, the light "paper" counterpart (`#fdfbf7`) |
| Content layer | **Instrument** | Readout row, hairline rules, uppercase micro-labels, 11–12.5px mono data, no nested cards |
| Device card | **Console** | Rounded card, phone thumbnail, two mono meta lines, build chips, status-left / action-right footer |
| Actions | all five | `[ verb ]` bracket buttons, coloured by the state the action produces |
| Table view | **new** | Section 4 below |

**Dropped: Instrument's left channel strip.** It was the most distinctive thing in that mock, so dropping it has to be deliberate about where its information goes — losing the rail must not lose the data:

| Rail element | New home |
|---|---|
| Per-host level meters | Hosts screen, as the 60-min heartbeat strip already specified in plan §10.3 |
| Host online/offline lamps | A compact fleet bar in the top chrome: `4 hosts · 1 stale` with the stale count in `--fail` |
| Selected-host filter | A filter chip row under the readouts, consistent with every other screen |
| Global occupancy | Analytics screen, where the 12-hour timeline already lives |

Rationale for dropping it: the rail cost ~190px of horizontal space on every screen to show four hosts. At 24 devices and 4 hosts that is a poor trade, and it forced the content column into a width where the table view below cannot breathe.

---

## 2. Shell

- **Max width 1340px**, centred, hairline left/right borders (Instrument's figure, wider than Terminal's 1280).
- **Top chrome, three rows:**
  1. Identity + fleet bar + theme toggle.
  2. Horizontal nav — Terminal's command-style tabs, since there is no side pane. **Five destinations, not twelve** — see §2.1.
  3. Per-screen head: title, one-line subtitle, and the **readout row** right-aligned.
- **Readout row replaces hero tiles.** Instrument's `.readout` pattern — 18px tabular figure over an 8.5px uppercase label, three or four per screen. This satisfies the "one big number per screen" rule without Console's gradient tile, which does not belong on Terminal's ground.
- **No sidebar, no nested cards, no card-inside-card.** Grouping is by spacing and hairline rules.

## 2.1 Navigation — five destinations, not twelve

**The mocks' twelve tabs are a mock artefact and must not ship.** They conflate three different things: top-level destinations, pages you reach by drilling into a row, and one page (`kit`) that exists only to show the component family. A nav bar is for the first category only.

The reference farm's own screens settle the shape — its top bar carried exactly five:

```
Devices · Infrastructure · Builds · Execution · Analytics
```

Adopt that information architecture:

| Nav item | Holds |
|---|---|
| **Devices** | the device grid, card ⇄ table toggle, multi-view |
| **Hosts** *(reference calls it "Infrastructure")* | agents, heartbeat strips, version drift |
| **Builds** | artifacts, sources, transfers |
| **Execution** | live runs, history, board, schedules — as sub-tabs within the screen |
| **Analytics** | pass rate, flake, latency, occupancy |

Everything else is reached, not navigated to:

- **Device detail** — drill-in from a device row or card.
- **Run detail** (Overview / Scenarios / Log / Cinema) — drill-in from a run row.
- **Board, History, Schedules** — sub-tabs inside Execution, not top-level items.
- **Activity** — the notification surface in the chrome, not a nav destination.
- **Kit** — mock only. Never ships; the component family lives in `docs/ui/guidelines.md`.

### What this changes in the code

`frontend/src/app/AppShell.tsx` currently declares six: Devices, Builds, Execution, Schedules, Analytics, Hosts. The single change is **folding Schedules into Execution as a sub-tab**, which also reunites the four things that are all "runs" — live, history, board and scheduled. The existing per-item `feature` gating stays exactly as it is.

### One naming call

The reference labels the hosts screen **Infrastructure**. Our route, API, model field (`machineId`), docs and `CLAUDE.md` all say *hosts*. **Recommendation: keep "Hosts".** Matching a label costs a vocabulary split between the UI and everything behind it, and "Infrastructure" is the vaguer word of the two.

### Three further things that screen confirms

Recorded because they validate choices already made in this plan rather than new ones:

1. A **Grid | Table** toggle sits on the reference's Devices page — the same two views §4 specifies, on the same screen.
2. Its sort control reads **Sort · State**, i.e. status order, matching §4.3's default.
3. Its right-hand chrome carries a **stale-agent count** (`6/14 agents stale`) — the same role as the fleet bar in §1 that absorbed the dropped side pane's lamps.

---

## 3. Card view (devices, board)

Console's card, recoloured to the Terminal ground. Locked details:

- Grid `repeat(auto-fill, minmax(212px, 1fr))`, 12px gap, items **stretch** so a short card does not leave a ragged row.
- Phone thumbnail: 26×44 outline; filled in `--run` when the device is streaming; dashed and dimmed when offline.
- Name in the UI font, 13.5px/700. Two mono meta lines: `6.4" · android 14` then the host.
- Build chips, mono 9.5px. Offline devices read `apps unknown` — never an empty chip row, never zero.
- Footer: status (swatch + glyph + word) left, one bracket action right.
- The card is **not** a click target. The name is the link; the bracket button is the action. One primary action per card, the rest behind the detail page.

## 4. Table view — the new work

### 4.1 Why both views exist

Cards answer *"which handset do I grab?"* — physical, visual, few at a time. Tables answer *"what is my fleet doing?"* — compare, sort, scan, act in bulk. The reference farm's screens were table-heavy precisely because cards stop scaling past roughly a dozen devices, and we are planning for 24+.

### 4.2 Where the toggle appears

Only where both readings are genuinely useful:

| Screen | View |
|---|---|
| **Devices** | card ⇄ table (toggle) |
| **Board** | card ⇄ table (toggle) |
| Hosts, Builds, Runs, History, Schedules, Analytics | table only |
| Activity | stream only |
| Device detail, Run detail | neither |

Default is **cards**; the choice is remembered per screen in `localStorage`, read defensively (private windows throw). Do not auto-switch on device count — unpredictable layout is worse than a wrong default.

### 4.3 Devices table columns

Derived from `Device` and `DeviceOverview`; nothing here needs a new API field except where marked.

| # | Column | Content | Sort | Align |
|---|---|---|---|---|
| 1 | Status | swatch + glyph + word | status order, not alphabetical | left |
| 2 | Device | name (UI font) + model id below (mono, dimmed) | name | left |
| 3 | OS | `android 14 · api 34` | version | left |
| 4 | Host | `machineId`, with a stale marker when the host missed heartbeats | host | left |
| 5 | Installed | up to 2 build chips then `+n`; full list in `title` | — | left |
| 6 | Run health | last-10 strip (plan §10.1) | pass rate | left |
| 7 | Claim | holder + expiry countdown, or `—` | expiry | left |
| 8 | Appium | latency in ms (plan §10.2) | numeric | **right** |
| 9 | Actions | bracket buttons | — | right |

Default sort: status order, then name. Numeric columns are `tabular-nums` and right-aligned.

### 4.4 Behaviour and reuse

**This is not new infrastructure.** `frontend/src/features/execution/components/RunTable.tsx` already runs TanStack Table with `SortingState`, the design-kit `Thead`/`Th` primitives and `aria-sort`. The devices table is a new column definition on that same stack.

Carry over, unchanged, the convention already documented at the top of `RunTable.module.css`: every unbounded user-supplied string gets a per-cell cap plus `title`, because one long branch or project name otherwise squeezes every other column.

- Sticky header; the table sits in an `overflow-x: auto` wrapper.
- Row height ~38px; row hover `--g2`; no zebra striping (hairlines carry the rhythm).
- A selection column appears only when multi-view is active — `DevicesPage` already has the `selectable` prop for this.
- Loading: skeleton rows of identical height, not a spinner.
- Empty: one line explaining what the screen holds, plus one primary action.
- `unknown` and `never run` render as `—`. Never `0`, never `0%`, never blank.

### 4.5 New components

```
frontend/src/features/devices/components/
  DeviceTable.tsx          column defs + TanStack wiring, modelled on RunTable
  DeviceTable.module.css
frontend/src/components/ui/
  ViewToggle.tsx           card ⇄ table, aria-pressed, two 44px targets
frontend/src/lib/
  useViewPreference.ts     localStorage-backed, try/catch, defaults to cards
```

---

## 5. Tokens

Base ramp and accent come from Terminal unchanged. **One decision is still open and must be settled with a test, not an opinion:**

> Amber `#ffb000` as the accent sits close to `--smoke: #e3b341`, which is a load-bearing device status. Either `smoke` moves to a clearly separated hue, or the accent is confined to chrome and focus rings and never rendered adjacent to a status swatch.

Resolve it by re-deriving the status set in OKLCH and running it against the existing `status-contrast.test.ts` before any component work. Everything else in the token layer is mechanical:

1. Rewrite `frontend/src/styles/tokens.css` on the Bench ramp, both themes.
2. Clear the 15 raw hex leaks across the 37 `*.module.css` files.
3. Re-derive the nine statuses in OKLCH; all must pass 4.5:1 text and 3:1 non-text on **both** grounds.
4. Wire the §15.2 grep gate into CI.
5. Merge the outcome into `docs/ui/guidelines.md` — that file, not this one, is the final home.

---

## 6. Sequencing, and a coordination note

**Another session is editing `DevicesPage.tsx` and `HostsPage.tsx` right now** (uncommitted: `HeartbeatStrip`, `FleetHealth`, `ToolchainChips`, `toolchain.ts`, `heartbeat-history.ts`). Those are the plan §10 gap components — the same ones this direction draws. To avoid a collision:

1. **Bench mock first** (12 screens, both views, light + dark) — the direction gets agreed on screen before any source file changes.
2. **Tokens + status derivation** — self-contained in `styles/`, touches nothing that session holds.
3. **`DeviceTable` + `ViewToggle` as new files** — no edit to `DevicesPage.tsx`.
4. **Wire the toggle into `DevicesPage.tsx` last**, after that session's work lands.

Per the project rule, steps 2–4 each update `docs/TODO.md`, `docs/accountability-2026-11.html`, plan §9 and the traceability doc in the same commit.
