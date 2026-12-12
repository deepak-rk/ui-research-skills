# Five-pass self-review log

**Review date:** 2026-12-03  
**Scope:** the v02 full-app study, research dossier, registry, and package
indexes. These are design-artifact reviews, not product acceptance or an
accessibility certification.

## Pass 1 — Scope and information architecture

- **Checked:** the 20 direction identities, all 12 view IDs, the earlier
  screen/component inventories, and the proposed five-destination navigation.
- **Finding/fix:** the picker called S05 “Execution” while the screen inventory
  calls that view “Runs.” Renamed the study view to “Runs”; retained
  “Execution” as the product-level destination. Kept Activity as a chrome
  surface and the Component kit as a study-only surface.
- **Result:** 12 selectable views map to five product destinations plus
  drill-ins/subviews and the component-kit study; no new shipping route is
  implied.

## Pass 2 — Component evidence and data truth

- **Checked:** all 18 component IDs against the earlier component study;
  claims against WCAG/WAI-ARIA, Carbon, USWDS, GOV.UK, Grafana, Appium,
  Playwright, and W3C media guidance; invented values against their labels.
- **Finding/fix:** the queued sample scenario shared the “offline” tone and
  appeared in the Failed board lane. Added a distinct muted tone and Queued
  lane. Changed the History table's “Finished” header to “Result,” and labelled
  the in-progress duration honestly. Host state now reads “Online” / “Active.”
- **Result:** the board presents Passed, Running, Failed, and Queued separately.
  The 18 component entries describe evidence, intent, risk, and whether a
  pattern is catalog-only. Research does not claim that invented metrics were
  measured or that palettes passed contrast.

## Pass 3 — Interaction and accessibility

- **Checked:** deep-link selection, product navigation, run-detail subviews,
  focus behavior, visible focus, touch target size, status wording, and
  feedback from non-functional sample controls.
- **Finding/fix:** run-detail tabs were initially decorative. Added distinct
  Overview, Scenarios, Logs, and Evidence subviews; retained focus on the
  selected tab. Internal screen navigation now moves focus to the new heading.
  Inert sample controls announce that no filter or setting was applied.
- **Verified:** keyboard Tab reached the theme control with a 2px visible
  outline; Enter selected a view; the application-view button measured 44px
  high. Run-detail tab changes and focus retention passed in the browser.
- **Limit:** these checks do not replace screen-reader testing or a full WCAG
  audit.

## Pass 4 — Visual distinctiveness and responsive rendering

- **Checked:** representative dark/light treatments, a desktop Blueprint host
  view, mobile history, all direction/view renderers, and page-level overflow.
- **Finding/fix:** a Blueprint grid crossed the page title and reduced its
  clarity. Removed the grid from the title surface while retaining it in the
  app chrome, then visually rechecked the result.
- **Verified:** the complete 20 × 12 matrix rendered as 240 unique v02 IDs with
  no uncaught browser errors. At 390px viewport width, all 12 views had no
  page-level horizontal overflow; wide tables remain independently
  horizontally scrollable.
- **Limit:** no user study, forced-colors certification, or measured contrast
  audit was performed.

## Pass 5 — Versioning, provenance, privacy, and tracking

- **Checked:** required package files, registry rows/links, v01 preservation,
  source boundaries, and workspace tracker/index links.
- **Verified:** the registry contains 260 unique records (20 archived v01 and
  240 v02), with all v02 fragment links valid. The v01 gallery copy's SHA-256
  matches its source snapshot. Repository UI indexes and `docs/TODO.md` point
  to the package.
- **Privacy decision:** user-supplied screenshots and notes with unverified
  confidentiality were not copied, quoted, or used as factual evidence.
  Every v02 sample is synthetic and clearly marked.
- **Result:** the earlier artifact remains intact; v02 and its registry are
  additive. The package describes itself as exploratory, not as the accepted
  product direction.
