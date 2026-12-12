---
name: ui-screen-research
description: Researches or reviews UI screens component by component, recording each component's anatomy, every state (marked seen or inferred), what draws the eye and why, the small parts, and the status of the user's own code after reading it, with results kept one file per component in a folder per area. Use when the user asks to review screens, compare their product against a reference product or screenshots, do a gap analysis, "a detailed analysis" of a UI, or says a review was too shallow.
---

# UI screen research

A feature list is not a review. "Scheduler: has clash detection" tells nobody what to build. This skill is for the pass that does: each screen is broken into components, and each component is described well enough that someone could build it and someone else could check it.

The method came from studying a reference product through 64 photographs of its screens and checking each finding against the user's own code. A one-line-per-feature first pass was rejected by the owner ("are you sure you have done detailed analysis"); the component pass that replaced it found wrong tracker rows and twelve real defects in the owner's code.

## What to record for each component

One file per component, always with the same sections:

1. **Purpose.** The question it answers or the action it enables.
2. **Anatomy.** Every element: labels, icons, counts, separators, the order they sit in.
3. **States.** Each one, and for each whether it was **SEEN** in a source or **INFERRED**. Empty, loading, error, disabled, long content, stale, selected, hover and focus count.
4. **What draws the eye, and why.** For example a verdict banner that turns red on a clash. This is the part a feature list always misses.
5. **Small parts.** Badges, tooltips, helper text, timestamps, the wording of an empty state.
6. **Interactions.** What each control does, what it asks before doing it, keyboard behaviour.
7. **Data.** What it needs, where it would come from, how fresh it must be.
8. **Copy.** The exact words, where they matter.
9. **Our status.** Present, partial or missing in the user's product, with `file:line`. Read the code before writing "present". A component that exists but is empty for the whole of a live run is not present.
10. **Size.** S, M or L, marked as an estimate.

## Folder layout

```
research/<subject>/
  README.md                 areas table, how far to trust it, defects found, cheap wins, build order
  01-<area>/
    README.md               index of the area's components and a suggested build order
    01-<component>.md
    02-<component>.md
  02-<area>/
```

Number areas and components so they sort in reading order.

## How to work

- **Split by area and run areas in parallel** when there are more than a few screens. Give every researcher the same file template and the same rules about SEEN and INFERRED. Each one reads all the sources for its area.
- **Read every source.** If a state the owner described appears in no source, mark it INFERRED and say who described it.
- **Check the user's code by reading it,** not by searching for a name. Cite `file:line`. After the research, re-check a sample of code claims by hand and report how many held.
- **Web links.** If links were written from memory, say so. Then fetch every one once and report: how many resolved, how many were dead and fixed or removed, how many block automated fetches.
- **Defects found on the way** go in a numbered table in the top README, with where they are. When one is fixed, mark it with the date; do not delete the row.
- **Cheap wins** get their own list: things the product could show today from data it already holds.

## The trust section

The top README must say how far to trust the work, in plain terms:

- which states are seen and which inferred;
- which code claims were re-checked and the result;
- which links were read and which were only cited;
- that sizes are estimates.

A reader who knows the limits can use the work. A reader who finds one unmarked guess stops trusting all of it.

## Confidential sources

Screenshots of someone else's product are confidential until shown otherwise. Describe architecture, behaviour and design. Carry no organisation, product, user, host, URL, branch or identifier into the notes. Do not embed or redistribute the pictures.

## After the research

- Update every tracker the project keeps (to-do list, traceability table, plan) in the same change, so no tracker says something the research has disproved.
- Report in short plain Markdown: counts, the defects table, the cheap wins, what is inferred. No designed report unless asked.

## Reviewing your own screens

The same template works with your own product as the subject: take screenshots of each page in each state (`reference-to-mockups/scripts/shots.cjs` in this repository does it), then go component by component. Review one section closely at a time. Describe problems, not prescriptions: "the action button disappears on the pale band (1.3:1)" is more useful than "change the colour".
