# Component-by-component research

This dossier turns the 18 areas catalogued by the earlier component study into
design requirements for the 20-direction gallery. The v02 Component kit names
all 18. The adjacent screens exercise only the patterns that can be shown
honestly with static synthetic data; entries marked *catalog-only* are
principles, not working controls.

## Shared foundations

### C01 · Shell and navigation

**Evidence:** The UI direction plan calls for five product destinations, with
detail pages reached by drilling into records; the WAI-ARIA tabs pattern
distinguishes navigation from layered in-page panels [R03]. **Decision:** keep
the app's five destinations separate from the study's 12-view picker. Activity
is a chrome action; the component kit is a study surface, not a shipping
destination. **Risk:** the 20-theme device examples retain their own distinct
headers, so the common navigation shell is most explicit on the other 11
views. This is a gallery limitation, not a recommendation to ship inconsistent
navigation.

### C02 · Device card

**Evidence:** Mobile Hub's guidelines require state, lock, stream, and action
to remain first-class; WCAG 2.2 requires minimum target size or spacing
[R01, R02]. **Decision:** show identity, platform, agent, state, recent health,
and one primary action. Keep the action disabled for busy/offline samples and
spell out the state. **Risk:** the static gallery cannot validate density at
the planned fleet scale or a real device thumbnail's legibility.

### C03 · Device table

**Evidence:** Carbon describes tables for structured resource comparison,
sort, selection, expansion, and batch actions; USWDS similarly emphasizes
structured information and accessible row/column headers [R04, R05]. **Decision:**
use semantic table markup, named headers, explicit per-row actions, and a
horizontal overflow wrapper. Do not imply sorting or selection works when it
does not. **Risk:** the sample has only three devices; high-density performance,
sticky headers, sorting, filters, and multi-view selection are not tested here.

### C04 · Status indicator

**Evidence:** WCAG 2.2's Use of Color and contrast criteria prohibit color as
the sole means of conveying information; text and non-text contrast have
separate thresholds [R02]. **Decision:** pair a state word with a visible
redundant dot/shape. Unknown, offline, busy, and ready are not collapsed into
one color scale. **Risk:** the prototype's palette has not had a measured
contrast audit; no palette is represented as passing WCAG.

### C05 · MCP setup and copy *(catalog-only)*

**Evidence:** The project guidelines call for scoped, explicit operator
actions; accessible feedback should identify the result and not depend on
color [R01, R02]. **Decision:** show permission scope and destination before
copying; report copy success locally. **Risk:** v02 includes no endpoint,
token, or copy-to-clipboard implementation. Do not add a real MCP URL or secret
to a visual artifact.

## Operational components

### C06 · Infrastructure metric

**Evidence:** Grafana distinguishes USE (utilization, saturation, errors) for
resource health from RED (rate, errors, duration) for service behavior [R06].
Appium separates its core, platform drivers, clients, and plugins [R07].
**Decision:** keep host/toolchain availability apart from test quality and
label runtime state as sample. **Risk:** mock heartbeat bars are decorative
samples, not a metric history; actual units, aggregation windows, stale
thresholds, and host identity are not inferred.

### C07 · Time-series chart

**Evidence:** Operational dashboards need an explicit measurement and time
window; Grafana's USE/RED guidance is useful for choosing which signals belong
together [R06]. WCAG non-text contrast also applies to informative chart marks
[R02]. **Decision:** label the illustrative seven-point pass-rate series and
repeat every value as text; distinguish test pass rate from infrastructure
health. **Risk:** all points are invented. The page is not a decision-grade
analytics view, and no trend, flake, latency, or occupancy conclusion can be
drawn from it.

### C08 · Execution row

**Evidence:** The UI guidelines require real-time stage and run status to
remain visible; Carbon's table guidance supports explicit row-level actions
[R01, R04]. **Decision:** keep run identity, project, device, state, and
summary together, with an explicit detail link. **Risk:** no row is connected
to a live run or authorization context.

### C09 · Live progress

**Evidence:** WAI-ARIA progress semantics distinguish determinate from
indeterminate progress; WCAG requires accessible names for controls [R02].
Mobile Hub's build guidelines call for bytes and percentage when available
[R01]. **Decision:** the sample download exposes a labelled `progressbar` and
the 67% / 32-of-48-MiB text; validation is a separate state. **Risk:** a static
sample cannot demonstrate WebSocket updates, cancellation, checksum
verification, or failure recovery.

### C10 · Console and log

**Evidence:** Playwright's Trace Viewer demonstrates the value of temporally
ordered evidence and linked events in debugging [R08]. **Decision:** retain
sequence and timestamps in a readable, horizontally scrollable log block;
mark it as a static example. **Risk:** no logs, command output, secrets, or
trace bundle from a real run are included.

### C11 · Trigger form

**Evidence:** GOV.UK's error-message guidance says to explain both what went
wrong and how to fix it; accessible forms use persistent labels and associate
errors with fields [R09]. **Decision:** a future real trigger surface needs
labelled project/suite/device fields, availability-aware device choices,
field-level errors, and a clear confirmation. **Risk:** v02 does not submit a
trigger form; the component is research/catalog-only, not a simulated backend
flow.

### C12 · Scenario list

**Evidence:** The existing screen inventory uses scenario outcomes as
drill-down targets. WCAG status rules and semantic tables support textual
outcomes and clear hierarchy [R02, R05]. **Decision:** show each scenario
name, explicit outcome, and a separate inspection action. **Risk:** the four
sample names and outcomes are invented and do not imply a real BDD framework.

### C13 · Step detail

**Evidence:** Playwright's trace model associates actions with time and
evidence [R08]. **Decision:** a real detail view should connect each step to
its stage, timestamp, log, and evidence without fabricating a causal sequence.
**Risk:** v02 has no real step timeline or trace association.

### C14 · Cinema and evidence

**Evidence:** W3C WAI guidance defines captions as synchronized text for speech
and meaningful non-speech audio [R10]; Playwright traces provide a debugging
reference for time-linked evidence [R08]. **Decision:** keep playback controls,
captions, and event timeline independently navigable. **Risk:** no movie,
caption track, screenshot, or device frame sequence ships in this mock; the
screen explicitly says evidence is not included.

### C15 · Analytics

**Evidence:** Grafana's dashboard guidance separates resource causes from
service symptoms [R06]; WCAG requires chart semantics not to rely on color
alone [R02]. **Decision:** separate run pass rate from host availability and
include a textual series summary. **Risk:** invented counts and series cannot
support trend comparisons, operational alerts, or reliability claims.

### C16 · Deploy and promotion *(catalog-only)*

**Evidence:** Explicit staged status and recovery actions are necessary when
an operation can affect a shared lab; WCAG requires clear error feedback [R02,
R09]. **Decision:** treat deployment as a distinct concept with stage, target,
rollback/retry conditions, and permission boundary. **Risk:** no deployment,
promotion, or rollback action exists in v02; do not make a decorative button
look executable.

### C17 · Empty, error, and loading states

**Evidence:** GOV.UK error messages pair an explanation with a correction;
the Mobile Hub guidelines distinguish loading skeletons, empty states,
errors, stale/reconnecting, and unauthorized states [R01, R09]. **Decision:**
do not use “zero” to mean unknown; distinguish missing data, offline,
validation failure, and waiting. **Risk:** v02 focuses on populated examples;
it does not implement a full state matrix for every page.

### C18 · Feedback and confirmation

**Evidence:** WAI-ARIA's modal-dialog pattern requires focus to enter the
dialog, remain within it, and return on close; keyboard Escape behavior is
specified [R11]. **Decision:** use non-interruptive feedback for reversible
sample actions; use a focus-managed confirmation only for consequential
actions. **Risk:** v02's notices are static gallery feedback, not a production
toast/dialog implementation.

## Cross-cutting acceptance questions

For a real implementation, revisit contrast in both themes; target and spacing
measurements; keyboard order and focus visibility; unknown/stale/error states;
overflow at narrow widths; truthful status/progress semantics; and whether
actions are enabled only when the corresponding backend operation and
authorization exist [R02, R03, R11]. The mock has not been certified on any of
these points.
