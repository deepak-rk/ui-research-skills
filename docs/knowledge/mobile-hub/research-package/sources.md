# Research sources, provenance, and limits

Research was checked against official standards and design-system guidance on
2026-12-03. Links are supplied for verification; descriptions below are
paraphrased. Repository UI material is copied under `source-snapshots/` so the
package remains useful if upstream docs later change.

## Evidence index

| ID | Source | Use in this package | Authority / caveat |
|---|---|---|---|
| R01 | [Mobile Hub UI guidelines](../source-snapshots/docs/ui/guidelines.md) and [direction plan](../source-snapshots/docs/ui/direction-plan.md) | Product vocabulary, status, loading/error states, five-destination information architecture, screen/component lineage. | Project requirements; proposed direction-plan details are not binding until adopted. |
| R02 | W3C [WCAG 2.2 Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), and [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) | Contrast, redundant state cues, minimum target sizing/spacing, and visible keyboard focus. | Normative WCAG 2.2 understanding pages explain success criteria; the mock was not measured or certified. AA text contrast is 4.5:1 for ordinary text and 3:1 for large text; meaningful non-text UI is 3:1. SC 2.5.8 is 24×24 CSS px or a defined exception; 44px is a comfort target, not the AA minimum. |
| R03 | W3C WAI-ARIA Authoring Practices Guide: [Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) and [Modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Distinguish application navigation from tabs; keyboard and focus behavior for real tabs/dialogs. | Authoring guidance, not itself the WCAG standard. The v02 screen picker is a group of buttons, not a fully implemented ARIA tabs widget. |
| R04 | IBM Carbon [Data table guidelines](https://carbondesignsystem.com/building-blocks/core/components/data-table/guidelines/) | Structured resource comparison, sorting/selection/expansion patterns, row actions, and toolbar considerations. | Product design guidance; actual app implementation may differ. |
| R05 | U.S. Web Design System [Table component](https://designsystem.digital.gov/components/table/) and GOV.UK [Table component](https://design-system.service.gov.uk/components/table/) | Semantic table structures for scanning/comparison and explicit row/column meaning. | Government design-system guidance, not a universal visual style requirement. |
| R06 | Grafana [Dashboard best practices](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/) | Separate infrastructure USE signals from service RED signals; label units and time windows. | Observability guidance; Mobile Hub must choose metrics from its own instrumentation. |
| R07 | Appium [Appium in a Nutshell](https://appium.io/docs/en/latest/intro/) | Keep platform driver/toolchain compatibility visible in device/host contexts. | Official Appium overview; does not define the product's host model. |
| R08 | Playwright [Trace Viewer introduction](https://playwright.dev/docs/trace-viewer-intro) | Time-linked action/log/evidence relationships for execution detail. | Product-specific trace viewer; used as an interaction reference, not as evidence of Mobile Hub capabilities. |
| R09 | GOV.UK Design System [Error message](https://design-system.service.gov.uk/components/error-message/) | Explain what failed and how to correct it; associate form errors with input. | Official government design-system example; Mobile Hub forms still need domain-specific validation. |
| R10 | W3C WAI [Captions and subtitles](https://www.w3.org/WAI/media/av/captions/) | Captions represent speech and meaningful non-speech audio synchronized with media. | Accessibility guidance; v02 has no media asset or caption track. |
| R11 | [World-class UI skill research map](../source-snapshots/docs/ui/reference/world-class-ui-skill.md) | Broader design, typography, color, motion, and multi-viewport critique research. | Secondary synthesis with mixed source types. Its social-media links are not treated as normative evidence; verify primary citations before implementation. |
| R12 | Apple Human Interface Guidelines [Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode.md) | Treat light/dark as deliberate appearances and re-check legibility with contrast and transparency settings. | Apple-platform guidance used as a design reference, not a web accessibility standard. |

## Research method

1. Re-read the local UI guidelines, proposed direction plan, mockup index,
   screen inventory, prior visual samples, and the world-class UI skill.
2. Kept the established 10 directions distinct from 10 new proposals; avoided
   collapsing them into workflows or presenting a single theme as selected.
3. Mapped the 12 views and 18 component areas to the local UI studies.
4. Used standards for measurable accessibility requirements and official
   design systems for interaction patterns; used product docs only for
   domain-specific context.
5. Reused one synthetic data contract across all directions and marked
   illustrative metrics, heartbeat shapes, logs, progress, and evidence.
6. Ran the full 20×12 renderer matrix in a browser and retained the outcome in
   [view research](./screens.md).

## Privacy boundary

Reference screenshots and user-provided notes were not embedded, copied, quoted,
or used as factual evidence in this package. The package uses only generalized
patterns from local project UI documents and public design-system/standards
sources. The repository snapshots are source context, not a redistribution of
private reference images.

## Limits

- These are visual hypotheses, not a comparative usability study or stakeholder
  decision.
- The screenshots/mockups do not prove contrast compliance, keyboard
  completeness, screen-reader quality, responsive behavior across every device,
  reduced-motion behavior, or forced-colors support.
- Sample metrics have no measured data source and must never be cited as
  operational facts.
- The exact final screen inventory and implementation details remain governed
  by accepted product architecture and the binding UI guidelines.
