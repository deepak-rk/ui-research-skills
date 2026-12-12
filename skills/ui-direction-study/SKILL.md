---
name: ui-direction-study
description: Runs a versioned design study that explores what a product's whole UI could become, as several switchable full-app ideas on shared invented data, each with one signature picture, written rules, state coverage and automated checks, without touching the real app. Use when the user wants UI directions, art directions, "more ideas to experiment with", a redesign exploration, a comparison of looks across every screen, or a new version (vNN) of an existing study.
---

# UI direction study

A study answers "what could this product look like?" before anyone commits. It lives in a folder beside the product, never in it. It shows several ideas as the same working app on the same invented data, so the only thing that differs is the idea. The owner looks, picks, rejects, and asks for the next version.

This method was worked out over seven versions of one study (a device-lab product). The full last version is in this repository under `docs/examples/ui-study-v07/`; its `DESIGN.md`, `IDEAS.md` and `README.md` are the model for the files described below. For visual rules (three colours and one font, tokens, states, contrast, the ban list) use the `world-class-ui` skill; this skill is about how to run the study.

## Before drawing anything

**Know the product.** Pages, the question each page answers, every thing and its states in the product's exact words, the real limits (smallest and largest data, long names, sources that go silent). Read the binding guideline and tokens if they exist.

**Write the job of the home page as one question** with a time and a range, for example: "Can I run something now, is anything wrong, and what is about to need a device? Under five seconds, for 2 devices or 64." Do the same for each main page. Every idea is judged against these.

**Research neighbouring fields, not other dashboards.** For the home picture of a device lab the useful sources were annunciator panels, well plates, railway signal diagrams, bed boards, parking guidance. For each pattern record: what it shows and how, the interaction, why it works, its weakness. Then test each against what breaks: 320 px wide; the picture's box; names of 25 to 35 characters; the largest data; the smallest data; nothing registered; one source silent. Describe sources honestly, say how many were read, and name the thin spots.

**Pitch in words first.** One paragraph per idea: its single picture, its mood, why it is useful. Lead with the picture. Get a pick before building. When the owner approves a set, build every one of them, not a subset.

## The one rule for ideas

An idea may change three pictures and its tokens. Nothing else.

1. The home page's picture.
2. The sign for the product's key states (for example clear, tail risk, clash).
3. The shape the main record is drawn in (for example a test run).

It may not rename a page, a state or a status. Panels beside the home picture (the big number, "needs attention", "running now") are written once and shared by every idea, so an idea cannot word them differently. A check fails if an idea uses a word outside the shared vocabulary.

This is what makes ideas comparable. Without it each idea drifts into a different product.

## Each idea

- **Three colours and one font**, with everything else mixed from them. The font comes from the subject (a signage face for a railway idea, a hyperlegible face where B8 must not read as 88). If the accent is close to a state colour, the state colour moves and that is written down.
- **A light and a dark theme** with the same roles.
- **One signature picture**, sized on purpose. Record the maximum width of every home picture and do not enlarge one without being asked. A picture is drawn for the width of its box, not scaled down to it. Text inside it lands at 10 px or more on screen. Instrument lines keep their weight however small the drawing is.
- **Coping with size.** Nothing about the data's shape is fixed at load. A picture never draws one label over another: it drops a label, groups, or wraps. Where a picture cannot cope, that is written as a number ("works to 40 devices"), not hidden. Long names are cut in the middle and keep their last words, because names in one family share their start.
- **A twin in words.** Every mark in a picture is a link with a full sentence for a screen reader, and a list under the picture repeats it. Every item can be reached by its full name from the home page.

## Rules every idea keeps

- One primary action and one big number per screen. The big number is the number you can act on.
- Status is a sign and a word, different in shape as well as colour.
- "We do not know now" is grey and dashed, and its words say "last known".
- A disabled control has its reason beside it. Destructive actions ask first and name the thing.
- Live data never steals focus.
- Text reflows at 200% on a 320 px screen. Tables scroll in their own box.
- Every home page has the same states besides "with data": one source stale, first run, loading, server not answering.
- In forced-colours mode, chrome follows the system and data keeps its fill.

## Sample data

All of it invented and marked as invented. The same data under every idea. Once the product's real shape is known, add a second sample set in that shape (real stage counts, real state lists, long realistic names) and run new ideas on it; keep old ideas on the old set so they still draw what they drew.

Reference screenshots the owner supplies are confidential until shown otherwise. Read them for patterns. Do not embed, copy or transcribe them, and carry no organisation, user, host, URL or identifier into the study.

## Folder and versions

```
ui-research-package/
  README.md            what each version is, where to start, privacy boundary
  research/            component, screen and source notes shared across versions
  versions/
    registry.csv       a stable ID and link for every idea-and-screen pair
    v01/ v02/ ...      one folder per version, never edited after the next one starts
      README.md        how to open it, what is new, how far each picture stretches, what was checked
      IDEAS.md         the pitches in words, then every new picture part by part
      DESIGN.md        the rules this version follows, exceptions and why, tensions with the binding guideline
      research/        one file per area
      <idea>.html      one small entry file per idea; shared code in assets/
      assets/          tokens.css, shared screens, one file per idea's pictures
      checks/          scripts: accessibility, reflow, forced colours, flows, pictures, same-as-previous
```

- A new version is a copy of the last with additions. Earlier versions are never changed. A script compares every carried-over idea with the previous version, HTML character for character and picture pixel for pixel, so "unchanged" is proven.
- Every file opens straight from disk. No server, no build step.
- A bar at the top switches idea, state, theme and component ideas, and keeps you on the same screen when you switch.
- Small ideas that apply to one component are switches, off by default, that appear in place in every idea.

## Review in five passes

Run these on each version and record findings and fixes in a review log:

1. **Scope and structure.** Every idea and screen present; names match the product.
2. **Evidence and data truth.** Claims match sources; invented values are labelled; no state shares another's sign.
3. **Interaction and accessibility.** Deep links, focus, keyboard, target size, status wording, what inert sample controls announce.
4. **Distinctiveness and responsiveness.** Ideas look different for a reason; no overflow at phone width; every idea-and-screen pair renders without errors.
5. **Versioning, provenance, privacy.** Registry complete, earlier versions intact, nothing confidential copied.

State the limits each time: automated checks are not a usability test or an accessibility certification.

## Status and words

A study is exploratory. It does not change the product's binding guideline until the owner adopts a direction, and its README says so at the top. When the owner says "implement", they mean the real app on real data; the study folder is the spec for that work, not the delivery. If a message mixes study words ("v6", "mock", "ideas") with product words ("implement", "the app", "toggle"), treat it as two jobs and say in one line which you are starting.

## Owner preferences learned in this study

See `docs/knowledge/owner-preferences.md` in this repository. In short: lead with the one picture; do not make a hero bigger on your own judgement; use the width well without stretching everything; build every approved sketch; report in plain short Markdown.
