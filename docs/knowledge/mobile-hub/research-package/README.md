# Mobile Hub UI research package

This package preserves the earlier gallery and adds versioned full-application
studies: **20 art directions × 12 views = 240 v02 illustrations**, alongside
20 archived v01 entries; an Observatory component-blend study in v03; the
three-concept full-app comparison in v04; and a focused, single-shell
Observatory iteration in v05. These are explorations, not adopted product
designs or implementation specifications. The binding source remains the
[UI guidelines](../ui/guidelines.md); the package keeps an older snapshot for
historical context.

**v03 is a separate additive study:** Observatory-based component blends,
20 blends × 14 views, and a distinct 280-row registry. See the [v03 index](./versions/v03/README.md).

**v04** compares Observatory, Tower, and Studio as full applications. See the
[v04 index](./versions/v04/README.md).

**v05** retains one Observatory shell and adds Orbit/Day home routes, a compact
device switcher, and audited 200% text reflow. See the [v05 index](./versions/v05/README.md).

## Start here

- [Versioned interactive study, v02](./versions/v02/full-app.html) — select a
  direction and a view; the URL fragment preserves the selection.
- [Versioned interactive study, v03](./versions/v03/full-app.html) — 20
  Observatory-based component blends × 14 views; opens locally in a browser.
- [v03 research dossier and artifact index](./versions/v03/README.md) —
  component research, scores, Album 4 generalized pattern map, blend matrix,
  per-blend Must checklist, 280-row registry, iteration log, and five reviews.
- [v04 full-app comparison](./versions/v04/README.md) — Observatory, Tower,
  and Studio, their concepts, coverage, and checks.
- [v05 Observatory prototype and research](./versions/v05/README.md) — one
  shell, Orbit and Day home routes, research notes, coverage, checks, and a
  dedicated route registry.
- [v05 route registry](./versions/v05/route-registry.csv) — 24 stable route
  IDs for the views checked by the v05 viewport audit.
- [Historical version registry](./versions/registry.csv) — 260 stable IDs
  covering the 20 archived v01 samples and all 240 direction/view pairs in v02.
- [v03 illustration registry](./versions/v03/registry.csv) — 280 stable IDs
  covering every v03 blend/view pair.
- [v01 gallery snapshot](./versions/v01/twenty-art-direction-gallery.html) —
  preserved unchanged as the earlier, Devices-only study.
- [Component-by-component research](./research/components.md) — 18 component
  patterns, evidence, decisions, and risks.
- [View-by-view research](./research/screens.md) — coverage for all 12 views.
- [Source index and limits](./research/sources.md) — evidence provenance and
  research constraints.
- [Five-pass review log](./research/review-log.md) — findings, fixes, and
  verification recorded per review pass.
- [Source snapshots](./source-snapshots/docs/ui/README.md) — copies of the
  repository's UI notes and earlier mockups used as local design context.

## Art directions

The first ten carry forward established identities and prior explorations:
Terminal, Instrument, Blueprint, Broadsheet, Console, The Wall, Atlas, Pulse,
Field Kit, and Ledger. Ten additional proposals widen the visual range:
Dispatch, Observatory, Docket, Switchboard, Monolith, Commons, Factory,
Logbook, Beacon, and Mosaic.

The shared invented sample data is intentionally held constant across
directions. Direction-specific treatments are hypotheses, not a usability
ranking. A visual identity should not conceal status, operational risk, or
accessibility requirements.

## Versioning

Identifiers use `D01–D20` for a direction and `S01–S12` for a view in v01/v02;
the illustration ID is `Dxx-Syy-vNN`. The 20 v01 records link to the preserved
Devices-only gallery; that archive uses its own direction picker. Each v02
record links to the self-contained HTML and its
`#direction=...&screen=...` fragment. The generated v02 page is a single
renderer rather than 240 duplicated files; each pairing is independently
addressable and recorded. v03 uses `B01–B20` for blends and `P01–P14` for
views, with IDs `Bxx-Pyy-v03` and `#blend=...&view=...` fragments. Its
registry is separate from the historical v01/v02 registry. v05 has its own
`V05-R01`–`V05-R24` route registry; it does not replace v04's concepts or any
earlier illustration. A future iteration must be added as a new immutable
version and registry set.

## Privacy and evidence boundaries

All names, hosts, devices, build states, run results, schedules, metrics, and
logs in v02–v05 are synthetic. No real device capture, stream, endpoint, user,
organization, repository, branch, identifier, or measured enterprise metric is
included. User-supplied screenshots and notes are not copied into this package:
their confidentiality could not be independently established. The copied
repository UI docs are retained as source context; they are not a license to
reuse any confidential reference material described by those docs.

v03's user-provided Album 4 screenshots were reviewed locally for generalized
patterns and are not embedded, copied, quoted, or transcribed. Their
filename-only index and privacy boundary are documented in the
[v03 pattern map](./versions/v03/album4-pattern-map.md).

Official standards and design-system guidance are summarized and linked in the
[source index](./research/sources.md) and v05's
[research record](./versions/v05/research.md). Verification scopes are listed
in each version's index. v05 has automated contrast, viewport, target-size,
interaction, and focused reflow checks; it has not been usability tested or
certified against WCAG. Static sample controls do not send device, build, run,
deploy, or schedule actions.
