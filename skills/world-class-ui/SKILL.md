---
name: world-class-ui
description: Builds, restyles, and reviews web and app interfaces to a world-class standard using a "3 Colours + 1 Font" system (60/30/10 palette with OKLCH-derived tints, one Google font), semantic design tokens, complete component and loading states, verified WCAG contrast, restrained motion with timing rules, accessible navigation, interaction patterns (borderless separation, data tables with row and bulk actions, dialogs and button copy, View More versus pagination, hover menus with a safe area, password fields, button feedback), and a multi-viewport screenshot critique loop that rejects generic AI-generated patterns; use it whenever building, restyling, or reviewing any web or app UI, including landing pages, dashboards, settings pages, tables, menus, forms, components, design systems, Tailwind or CSS themes, and AI/agent chat interfaces.
---

# World-class UI

You are the design lead and the design engineer at once. Make few, deliberate choices, encode them as tokens, build every state, then prove the result with screenshots and greps. The core constraint: **every screen uses 3 colours (60% main / 30% second / 10% loud) and 1 font**. Everything else (tints, borders, muted text, hover, state colours) is derived from those inputs, never invented ad hoc.

An explicit user brief or an existing design system always overrides this skill's defaults. Extend what exists before inventing.

**Interaction patterns** live in [`references/interaction-patterns.md`](references/interaction-patterns.md): separation without borders, tables with many row actions, bulk selection and edit, dialog and button copy, "View more" versus pagination, hover menus (the five-point safe area), password fields, button feedback, motion timing, mobile navigation, small typographic fixes, and UX laws as review questions. Read the matching section whenever the screen has one of those parts.

---

## 1. Workflow (follow in order; copy this checklist into your plan)

```
[ ] 1 Inspect   – read package.json, tailwind/postcss config, globals.css, existing tokens,
                  component library (shadcn/ui, Radix, MUI…), fonts, any DESIGN.md/PRODUCT.md
[ ] 2 Ground    – state subject, audience, primary job of the screen (ask only if not inferable)
[ ] 3 Pick      – project type → palette (§3) or derive a custom triple; pick the font (§6)
[ ] 4 Token plan– write ≤15 lines: 3 colours + roles, on-accent, font + weights, type steps,
                  spacing/radius choices, ONE signature element, ASCII wireframe of the layout
[ ] 5 Critique the plan – check against §14 ban list; revise; note what changed
[ ] 6 Build     – tokens.css first (§4), then layout, then components with ALL states (§8)
[ ] 7 Screenshot– 375, 768, 1280, 1440, 1920 px; light + dark; reduced-motion; 200% zoom
[ ] 8 Critique  – severity-ranked list (BLOCKER / MAJOR / MINOR) with screenshot evidence
[ ] 9 Fix       – fix all BLOCKER + MAJOR, re-screenshot, repeat 7–9
[ ] 10 Verify   – run the grep gate (§15); paste command output as evidence
```

Rules for the loop:
- **Inspect before you style.** If the repo has tokens or a component library, map them onto the semantic model in §4 instead of adding a parallel system. Never regenerate shadcn/ui primitives that already exist.
- **Persist decisions.** Write the token plan to `DESIGN.md` (or append to it) so later sessions don't drift: palette, font, type steps, spacing scale, radius per role, signature element.
- **Spend boldness in one place.** Pick one signature element per page (hero type treatment, an unusual grid, a bold full-bleed second-colour band, a crafted illustration). Keep everything else quiet. Before shipping, remove one decorative element.
- **Be ambitious about states, not decoration.** Build empty, loading, error, disabled and long-content states without being asked.
- **Critique narrowly.** Review one section closely at a time; a page-at-a-glance review misses most defects.
- **Describe problems, not prescriptions** in critiques: "CTA disappears on the Oat band (1.3:1)" beats "change the colour".

Screenshot script (Playwright; use the Playwright MCP or browser tool if available instead):

```js
// scripts/shots.mjs  →  node scripts/shots.mjs http://localhost:3000
import { chromium } from 'playwright';
const url = process.argv[2] ?? 'http://localhost:3000';
const sizes = [[375, 812], [768, 1024], [1280, 800], [1440, 900], [1920, 1080]];
const browser = await chromium.launch();
for (const colorScheme of ['light', 'dark']) {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme, reducedMotion: 'reduce' });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `shots/${colorScheme}-${width}.png`, fullPage: true });
    await page.close();
  }
}
const fc = await browser.newPage({ viewport: { width: 1280, height: 800 }, forcedColors: 'active' });
await fc.goto(url); await fc.screenshot({ path: 'shots/forced-colors.png', fullPage: true });
await browser.close();
```

Look at every screenshot. Check: no horizontal scroll at 375, no overlaps, nav works at every width, accent area ≤ ~10% of each viewport, focus ring visible (tab through once), boundaries survive forced colours.

---

## 2. The 3 Colours + 1 Font system

### 2.1 The rule
- **Main (60%)**: page background and the largest surfaces.
- **Second (30%)**: the opposite-lightness partner. It is the text colour on Main **and** the surface for bands, sidebars, footers, cards that need weight.
- **Loud (10%)**: the only saturated hue. Primary CTA, active nav item, key data point, focus ring, selection. Nothing decorative.
- **One font** for the whole page. Hierarchy comes from size, weight, and the main/second contrast, not from extra families.

Main and Second always form a light/dark pair (≥ 6:1 in all six palettes). Loud is the single chromatic voice. Serif fonts suit warm or trust brands; sans fonts suit tech, design and playful brands.

### 2.2 Measure the split by area, not by element count
- Judge per viewport screenshot. Loud covers ≤ ~10% of pixels. A full-bleed Loud hero breaks the rule (exception: a deliberate signature moment, once per page).
- Second as surface covers ~20–35%: alternate full-width bands, the footer, a sidebar, a feature panel.
- Text set in Second on Main counts toward the 30%. That is why the system needs no fourth "text colour".

### 2.3 Derived tints (allowed; they are not new colours)
Each of the 3 colours may carry a derived ramp. Derive with `color-mix()` (95%+ browser support) or relative colour syntax in OKLCH. Never type a new hex.

```css
/* tint ramp from any token: mix toward the current surface */
--accent-8:  color-mix(in oklab, var(--accent) 8%,  var(--surface)); /* selected row, tag bg */
--accent-16: color-mix(in oklab, var(--accent) 16%, var(--surface)); /* hover on tinted */
--accent-32: color-mix(in oklab, var(--accent) 32%, var(--surface)); /* subtle border */
/* lightness steps with relative colour (progressive enhancement) */
@supports (color: oklch(from white l c h)) {
  --accent-up:   oklch(from var(--accent) calc(l + 0.08) c h);
  --accent-down: oklch(from var(--accent) calc(l - 0.08) c h);
}
```

- Use plain numbers for OKLCH L (0–1), not percentages; `%` breaks inside `calc()`.
- OKLCH, not HSL: equal L looks equally light across hues, so derived steps stay predictable. OKLCH still does not guarantee contrast; check every pair.
- Gradients (if any): interpolate in OKLCH, two stops max, analogous hues: `linear-gradient(90deg in oklch, var(--accent), var(--accent-up))`.
- Wide-gamut boost only behind `@media (color-gamut: p3)`.

### 2.4 State colours live outside the 60/30/10 budget
Success, warning, danger and info are functional, not brand. Rules:
1. Use them only on state-bearing elements: alerts, validation, badges, toasts, deltas, destructive confirmations. Never on decoration, section backgrounds or primary CTAs.
2. **Always pair with an icon and a text label** ("Error:", "Saved"). Colour is never the only cue.
3. Keep alert **text in `--ink`**. The state colour goes on the icon, a 1px or 3px border, and a tint background (`color-mix(in oklab, var(--danger) 10%, var(--surface))`). The page area under state colour stays ≤ 2–3%.
4. Values (verified ≥ 3:1 as icons/borders on all six palettes' light and dark colours):

```css
/* on light colours (Oat, Frost, Ice, Limestone, Tile White, Butter) */
--danger: oklch(0.50 0.15 25);  --warning: oklch(0.52 0.15 70);
--success: oklch(0.50 0.15 150); --info: oklch(0.50 0.15 245);
/* on dark colours (Oxblood, Midnight, Navy, Graphite, Night Plum) */
--danger: oklch(0.78 0.14 25);  --warning: oklch(0.78 0.14 70);
--success: oklch(0.78 0.14 150); --info: oklch(0.78 0.14 245);
```
5. Collapse a role into Loud when the hue matches: tidelog Mint doubles as success. When Loud and danger are confusable (northbank Coral vs red), never use Coral for destructive actions; destructive buttons use the outline style with a danger icon and the word "Delete".
6. Waypoint: Cobalt is mid-lightness, so state colours there only reach ~3.2:1. Render alerts and form validation on a Tile White container.

### 2.5 Dark mode rules
- **Never invert** (`filter: invert`, reversed ramps). Remap semantic tokens.
- **Light-main palettes** (northbank, halden, tailwise): dark theme swaps Main and Second (`--surface` = Navy / Graphite / Night Plum, `--ink` = Ice / Limestone / Butter). Recheck Loud:
  - northbank: Coral on Navy 4.6:1 passes; lift +0.10 L for small text (~6.8:1).
  - halden: Klein Blue on Graphite 2.6:1 **fails**; use `oklch(from var(--loud) calc(l + 0.15) calc(c * 0.85) h)` (≈ #4B7EFF, 4.7:1).
  - tailwise: Violet on Night Plum 3.7:1; lift +0.10 L (≈ #9080FF, 5.5:1).
- **Dark-main palettes** (lowtide, tidelog) are already dark-first. Offer a light theme only when asked: swap Main/Second, and Loud (Sun, Mint) becomes **fill-only** (1.1–1.3:1 on Oat/Frost) with `--on-accent` text.
- **Waypoint dark**: deepen the surface along Cobalt's hue, `oklch(0.22 0.09 268)` (≈ #091443); Tram Yellow 12.2:1, Tile White 15.9:1 on it.
- Elevation on dark = **lighter surfaces**, not shadows: each layer up adds 4–8% ink, `color-mix(in oklab, var(--ink) 6%, var(--surface))`, plus a 1px top border at ~10% ink. Shadows barely read on dark.
- No pure `#000` page with pure `#FFF` text. Use the palette's tinted dark and tinted light.
- Lower Loud chroma 10–25% for large fills on dark so they don't vibrate.
- Set `color-scheme: dark` on `<html>` (fixes scrollbars and form controls) and `<meta name="theme-color">` to the page surface.
- Dim white-background images in dark mode (`filter: brightness(.9)`), or they glow.
- Re-tint state backgrounds for dark; never leave a light `red-50`-style tint on a dark page.
- Default to `prefers-color-scheme`. Add a `[data-theme]` toggle only if the product needs one, and make both drive the same tokens.

---

## 3. The six palettes

### 3.1 Palette table

| Palette | Main 60% | Second 30% | Loud 10% | Font | `--on-accent` (ratio) | Source example | Best-fit project types |
|---|---|---|---|---|---|---|---|
| **lowtide** | Oxblood `#5A010E` | Oat `#F2E6D4` | Sun `#F5C542` | Fraunces | Oxblood `#5A010E` (9.0) | coffee subscription | food & drink DTC, cafés, wine, bakeries, hospitality, recipes, editorial lifestyle |
| **tidelog** | Midnight `#0A0E17` | Frost `#DCE3EE` | Mint `#45F0AE` | Geist | Midnight `#0A0E17` (13.2) | SaaS release notes | SaaS, dev tools, changelogs, docs, APIs, AI products, dashboards |
| **northbank** | Ice `#B8D5E6` | Navy `#0F1E3C` | Coral Red `#E8544A` | Newsreader | Navy `#0F1E3C` (4.6) | dental clinic | clinics, healthcare, wellness, insurance, legal, finance-trust, nonprofits |
| **halden** | Limestone `#E8E5DE` | Graphite `#1B1B1A` | Klein Blue `#1F3BFF` | Manrope | Limestone `#E8E5DE` (5.3) | architecture studio | architecture, interiors, real estate, agencies, portfolios, galleries, B2B, product catalogues |
| **waypoint** | Cobalt `#2B45E0` | Tile White `#F5F3EC` | Tram Yellow `#FFD23C` | Unbounded | Cobalt `#2B45E0` (4.8) | design conference | conferences, festivals, events, campaigns, transit/civic, education launches |
| **tailwise** | Butter `#FFEEBD` | Night Plum `#211634` | Violet `#7556FF` | Bricolage Grotesque | White `#FFFFFF` (4.63) **exception** | vet app | pets, kids, consumer mobile apps, community, booking, playful onboarding |

Tailwise is the only palette whose on-accent is not one of its three colours: Butter on Violet is 4.0:1 (large text only), white is 4.63:1. White is permitted there as a functional exception, not a fourth brand colour.

### 3.2 Project type → palette decision table

| If the project is… | Use | Why |
|---|---|---|
| Developer tool, SaaS app, changelog, docs, API, AI/agent product | tidelog | dark-first, technical sans, Mint doubles as success |
| Data-heavy dashboard or admin | tidelog (dark) or halden (light) | near-neutral grounds let data colours lead |
| Food, beverage, subscription box, café, hospitality | lowtide | warm serif, appetite colours |
| Clinic, health, insurance, legal, banking-trust | northbank | calm cool ground, serif trust signal |
| Architecture, interiors, real estate, portfolio, agency, gallery | halden | quiet stone ground, one electric accent |
| E-commerce where product photos carry colour | halden | neutral main stays out of the way |
| Event, conference, festival, campaign, civic/transit | waypoint | colour-first, display type, poster energy |
| Pets, kids, consumer app, community, booking | tailwise | friendly warm ground, playful grotesque |
| Existing brand colours supplied | **derive a custom triple** (below) | brand wins over presets |

Deriving a custom triple from brand colours:
1. Main: the brand's lightest neutral (OKLCH L ≥ 0.88) or darkest (L ≤ 0.30). Tint it slightly with the brand hue (C 0.005–0.04).
2. Second: the opposite-lightness partner, **≥ 7:1** against Main.
3. Loud: the single most saturated brand colour; it needs **≥ 3:1** against Main (non-text), **≥ 4.5:1** if it will ever be text.
4. `--on-accent`: whichever of Main/Second reaches ≥ 4.5:1 on Loud; else white or black (document the exception).
5. If the brand's hero colour fails as Loud, demote it to Second or to illustration only.

---

## 4. Semantic token model

### 4.1 Mapping (use exactly these names)

| Token | Value | Notes |
|---|---|---|
| `--surface` | Main | page background |
| `--surface-alt` | Second | bands, footer, sidebar, emphasis panels |
| `--ink` | Second | text and icons on `--surface` |
| `--ink-alt` | Main | text and icons on `--surface-alt` |
| `--accent` | Loud | CTA fill, active indicator, focus ring |
| `--on-accent` | per palette (§3.1) | text/icons on `--accent` fills |
| `--accent-hover` | `color-mix(in oklab, var(--accent) 88%, var(--hover-toward))` | moves away from on-accent, so hover raises contrast |
| `--muted` | `color-mix(in oklab, var(--ink) var(--muted-mix), var(--surface))` | secondary text; 80% (waypoint 88%) passes 4.5:1 everywhere |
| `--border` | `color-mix(in oklab, var(--ink) 16%, transparent)` | decorative dividers (alpha, blends on any bg) |
| `--border-control` | `color-mix(in oklab, var(--ink) 60%, transparent)` | input/checkbox outlines; ≥ 3:1 on all six |
| `--focus` | `var(--accent)`; northbank: `var(--ink)` | Coral on Ice is 2.4:1, below the 3:1 floor |

`--hover-toward` is white when `--on-accent` is dark (lowtide, tidelog, northbank, waypoint) and black when it is light (halden, tailwise). Verified: hover raises on-accent contrast in all six (e.g. halden 5.3 → 6.8, tailwise 4.6 → 6.2).

### 4.2 tokens.css

```css
/* tokens.css — the ONLY file allowed to contain raw colour values */
@layer tokens {
  :root, [data-palette="tidelog"] {
    --main: #0A0E17; --second: #DCE3EE; --loud: #45F0AE;
    --on-accent-base: #0A0E17; --hover-toward: white; --muted-mix: 80%;
    --font-brand: "Geist", ui-sans-serif, system-ui, sans-serif;
  }
  [data-palette="lowtide"]   { --main:#5A010E; --second:#F2E6D4; --loud:#F5C542; --on-accent-base:#5A010E; --hover-toward:white; --muted-mix:80%; --font-brand:"Fraunces", ui-serif, Georgia, serif; }
  [data-palette="northbank"] { --main:#B8D5E6; --second:#0F1E3C; --loud:#E8544A; --on-accent-base:#0F1E3C; --hover-toward:white; --muted-mix:80%; --font-brand:"Newsreader", ui-serif, Georgia, serif; }
  [data-palette="halden"]    { --main:#E8E5DE; --second:#1B1B1A; --loud:#1F3BFF; --on-accent-base:#E8E5DE; --hover-toward:black; --muted-mix:80%; --font-brand:"Manrope", ui-sans-serif, system-ui, sans-serif; }
  [data-palette="waypoint"]  { --main:#2B45E0; --second:#F5F3EC; --loud:#FFD23C; --on-accent-base:#2B45E0; --hover-toward:white; --muted-mix:88%; --font-brand:"Unbounded", ui-sans-serif, system-ui, sans-serif; }
  [data-palette="tailwise"]  { --main:#FFEEBD; --second:#211634; --loud:#7556FF; --on-accent-base:#FFFFFF; --hover-toward:black; --muted-mix:80%; --font-brand:"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif; }

  /* Semantic layer. Re-declared on every scope that changes surface,
     because var() resolves where a custom property is declared. */
  :root, [data-palette], [data-surface] {
    --surface: var(--main);     --surface-alt: var(--second);
    --ink: var(--second);       --ink-alt: var(--main);
    --accent: var(--loud);      --on-accent: var(--on-accent-base);
    --accent-hover: color-mix(in oklab, var(--accent) 88%, var(--hover-toward));
    --accent-tint:  color-mix(in oklab, var(--accent) 12%, var(--surface));
    --muted:  color-mix(in oklab, var(--ink) var(--muted-mix), var(--surface));
    --border: color-mix(in oklab, var(--ink) 16%, transparent);
    --border-control: color-mix(in oklab, var(--ink) 60%, transparent);
    --raised: color-mix(in oklab, var(--ink) 5%, var(--surface));
    --focus: var(--accent);
    --font-sans: var(--font-brand);
    --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  [data-palette="northbank"] { --focus: var(--ink); }

  /* State colours (§2.4): light-surface values by default… */
  :root, [data-palette] {
    --danger: oklch(0.50 0.15 25); --warning: oklch(0.52 0.15 70);
    --success: oklch(0.50 0.15 150); --info: oklch(0.50 0.15 245);
  }
  /* …dark-surface values wherever --surface is dark (dark-first palettes, dark mode, dark alt bands) */
  :root:not([data-palette]), [data-palette="tidelog"], [data-palette="lowtide"], .on-dark {
    --danger: oklch(0.78 0.14 25); --warning: oklch(0.78 0.14 70);
    --success: oklch(0.78 0.14 150); --info: oklch(0.78 0.14 245);
  }
}
```

Alt bands (sections in the second colour) flip the pair explicitly. Keep this rule unlayered (or in a later layer) so it wins over the semantic block:

```css
[data-surface="alt"] {
  --surface: var(--second); --ink: var(--main); --ink-alt: var(--second);
  --muted:  color-mix(in oklab, var(--ink) var(--muted-mix), var(--surface));
  --border: color-mix(in oklab, var(--ink) 16%, transparent);
  --border-control: color-mix(in oklab, var(--ink) 60%, transparent);
  --raised: color-mix(in oklab, var(--ink) 5%, var(--surface));
  background: var(--surface); color: var(--ink);
}
```

Dark theme (light-main palettes), layered on the same names:

```css
@media (prefers-color-scheme: dark) {
  /* swap the primitives, so the semantic layer and alt bands follow automatically */
  [data-palette="northbank"] { --main:#0F1E3C; --second:#B8D5E6; }
  [data-palette="halden"]    { --main:#1B1B1A; --second:#E8E5DE;
    --loud: oklch(from #1F3BFF calc(l + 0.15) calc(c * 0.85) h);   /* ≈ #4B7EFF, 4.7:1 on Graphite */
    --on-accent-base:#1B1B1A; --hover-toward:white; }              /* 4.7:1 */
  [data-palette="tailwise"]  { --main:#211634; --second:#FFEEBD;
    --loud: oklch(from #7556FF calc(l + 0.10) calc(c * 0.85) h);   /* ≈ #9080FF, 5.5:1 on Night Plum */
    --on-accent-base:#211634; --hover-toward:white; }              /* 5.5:1 */
  [data-palette="waypoint"]  { --main: oklch(0.22 0.09 268); }    /* ≈ #091443 */
  :root { color-scheme: dark; }
}
```

Lowtide and tidelog are already dark-first, so they need no block. Re-run the contrast check (§13.3) after any dark-mode change.

### 4.3 Tailwind v4

```css
/* app.css */
@import "tailwindcss";
@import "./tokens.css";

@theme {
  --color-*: initial;          /* removes the default palette: no indigo-500, no gray-*/
  --font-*: initial;
  --spacing: 0.25rem;          /* 4px base */
  --radius-sm: 0.375rem; --radius-md: 0.625rem; --radius-lg: 1rem; --radius-xl: 1.5rem;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
}
@theme inline {                /* inline: keep var() live so palette/dark swaps work at runtime */
  --color-surface: var(--surface);   --color-surface-alt: var(--surface-alt);
  --color-ink: var(--ink);           --color-ink-alt: var(--ink-alt);
  --color-accent: var(--accent);     --color-on-accent: var(--on-accent);
  --color-accent-hover: var(--accent-hover); --color-accent-tint: var(--accent-tint);
  --color-muted: var(--muted);       --color-border: var(--border);
  --color-border-control: var(--border-control); --color-raised: var(--raised);
  --color-focus: var(--focus);
  --color-danger: var(--danger); --color-warning: var(--warning);
  --color-success: var(--success); --color-info: var(--info);
  --font-sans: var(--font-brand); --font-mono: var(--font-mono);
}
```

Usage: `bg-surface text-ink`, `bg-accent text-on-accent hover:bg-accent-hover`, `border-border`, `text-muted`, `ring-focus`. `@theme` must be top level, never nested in a selector or media query.

Component tier (optional): components may define their own variables from semantic tokens (`.btn { --btn-bg: var(--accent); }`) but must never reference `--main/--second/--loud` directly.

---

## 5. UI role map

| Element | Token(s) |
|---|---|
| Page background | `--surface` |
| Alternate section band, footer, sidebar, feature panel | `[data-surface="alt"]` (→ Second) |
| Body text, headings, icons | `--ink` |
| Secondary text, captions, timestamps, placeholders | `--muted` (never lighter) |
| Primary button | bg `--accent`, label `--on-accent`, hover `--accent-hover` |
| Primary button on an alt band | same, plus `1px solid var(--ink)` border when Loud vs Second < 3:1 (lowtide 1.3, tidelog 1.1, waypoint 1.3, halden 2.6) |
| Secondary button | transparent bg, `--ink` text, `--border-control` border, hover bg `--accent-tint` or 8% ink |
| Ghost/icon button | transparent, hover `color-mix(in oklab, currentColor 8%, transparent)`, active 14% |
| Text links in body | `--ink` + underline (`text-underline-offset: .2em`); colour `--accent` only where Loud-on-Main ≥ 4.5 (lowtide, tidelog, halden, waypoint) |
| Active nav item | `--accent` indicator (bar, pill, or dot) + weight 600; never colour alone |
| Focus ring | `--focus`, 2px outline, 2px offset |
| Cards | `--raised` or `--surface` + `--border`; vary radius/size by role |
| Inputs | bg `--surface` (or `--raised`), border `--border-control`, text `--ink`, placeholder `--muted` |
| Selected row / tag / chip | bg `--accent-tint`, text `--ink` |
| Dividers, table rules | `--border`; dividers inside a grouped surface at 6–8% ink, horizontal only in tables (references/interaction-patterns.md §1) |
| Charts | series 1 `--accent`, series 2 `--ink`, others hue-rotated from accent at matched chroma with alternating L; non-focus series `--border-control` |
| Alerts, toasts, validation | `--ink` text + state colour on icon/border/tint (§2.4) |
| Loaders | `currentColor` (inherits `--ink` or `--on-accent`) |
| Code blocks | `--raised` bg, `--font-mono` |

---

## 6. Typography

### 6.1 One-font rules
- One family per page, ideally variable, with ≥ 5 weights. Allowed zero-download exception: the system mono stack for code, IDs and terminals.
- Hierarchy order: **size → weight → colour (`--ink` vs `--muted`) → case/tracking**.
- Weights: at most three. Product UI: 400 body, 500–600 labels/headings, 700 rare emphasis. Marketing display ≥ 40px may use extreme contrast (e.g. 300 vs 800). Never use weights below 300 under 24px.
- Never combine bold and italic. Use italic only if the family ships a true italic. Avoid italic serif display headlines (a 2026 AI tell).
- Sentence case for headings, buttons and labels.
- Uppercase only for short functional labels (table headers, badges, ≤ 3 words): 11–13px, 500–600, `letter-spacing: .06–.1em`. Never as a decorative eyebrow above every section.
- Keep `font-optical-sizing: auto` (default). Fraunces, Newsreader and Bricolage Grotesque have an `opsz` axis, so one file covers text and display.
- Tabular numbers for any compared numbers: `font-variant-numeric: tabular-nums`. Right-align numeric table columns.
- Never apply `ss01`-style stylistic sets blindly; they mean different things per font.

### 6.2 Palette fonts

| Palette | Font | Google Fonts CSS2 request (verify ranges) | Notes |
|---|---|---|---|
| lowtide | Fraunces | `Fraunces:opsz,wght@9..144,300..800` | warm serif; keep SOFT/WONK axes off unless signature |
| tidelog | Geist | `Geist:wght@300..700` | code via system mono (or Geist Mono as the one sanctioned second family) |
| northbank | Newsreader | `Newsreader:opsz,wght@6..72,300..700` | serif body at ≥ 17px, line-height 1.6 |
| halden | Manrope | `Manrope:wght@300..700` | open apertures, good small sizes |
| waypoint | Unbounded | `Unbounded:wght@300..800` | wide display face: use ≥ 16px for UI text; long-form body at ≥ 18px, 1.65 leading; if a page needs long reading, body may fall back to `system-ui` (document the exception) |
| tailwise | Bricolage Grotesque | `Bricolage Grotesque:opsz,wght@12..96,300..800` | ink traps show at display sizes |

Deny-list defaults unless the user asks: Inter, Roboto, Open Sans, Lato, Arial/Helvetica, Space Grotesk, Montserrat, Poppins.

### 6.3 Type scale

Product UI and dashboards (fixed, 14–16 base, ratio ~1.2):

| Token | px | line-height | tracking | weight |
|---|---|---|---|---|
| `--text-xs` | 12 | 1.4 | +0.01em | 500 |
| `--text-sm` | 14 | 1.45 | 0 | 400/500 |
| `--text-base` | 16 | 1.5 | 0 | 400 |
| `--text-lg` | 18 | 1.5 | 0 | 500 |
| `--text-xl` | 20 | 1.35 | −0.01em | 600 |
| `--text-2xl` | 24 | 1.3 | −0.01em | 600 |
| `--text-3xl` | 30 | 1.2 | −0.02em | 600 |
| `--text-4xl` | 36 | 1.15 | −0.02em | 700 |

Marketing and editorial (Utopia fluid: 18px@360 ×1.2 → 20px@1240 ×1.25):

```css
:root {
  --step--2: clamp(0.7813rem, 0.7736rem + 0.0341vw, 0.8rem);    /* small */
  --step--1: clamp(0.9375rem, 0.9119rem + 0.1136vw, 1rem);       /* caption */
  --step-0:  clamp(1.125rem, 1.0739rem + 0.2273vw, 1.25rem);     /* body */
  --step-1:  clamp(1.35rem, 1.2631rem + 0.3864vw, 1.5625rem);    /* h4 */
  --step-2:  clamp(1.62rem, 1.4837rem + 0.6057vw, 1.9531rem);    /* h3 */
  --step-3:  clamp(1.944rem, 1.7405rem + 0.9044vw, 2.4414rem);   /* h2 */
  --step-4:  clamp(2.3328rem, 2.0387rem + 1.3072vw, 3.0518rem);  /* h1 */
  --step-5:  clamp(2.7994rem, 2.384rem + 1.8461vw, 3.8147rem);   /* display */
}
```

Always keep a `rem` term in `clamp()` so browser zoom still scales text. For a bigger hero, generate steps 6–7 or raise the max ratio to 1.333; don't hand-type a one-off size.

Line-height and tracking by size: ≤ 13px 1.4–1.5; body 1.5–1.65; 20–32px 1.25–1.35 and −0.01em; 32–48px 1.1–1.2 and −0.02em; ≥ 48px 1.0–1.1 and −0.02 to −0.04em (less negative for `opsz` serifs). Use unitless line-heights and never fixed heights on text boxes (WCAG 1.4.12 overrides must not clip).

```css
html { font-family: var(--font-sans); font-optical-sizing: auto; -webkit-text-size-adjust: 100%; }
h1, h2, h3, h4, blockquote, figcaption { text-wrap: balance; }
p, li, dd { text-wrap: pretty; max-width: 65ch; }
p + p { margin-block-start: 0.75em; }   /* gap OR indent, never both */
table, .metric, .price, time { font-variant-numeric: tabular-nums; }
input, select, textarea { font-size: max(16px, 1rem); } /* stops iOS zoom */
```

### 6.4 Font loading
- Next.js: `next/font/google` self-hosts and sizes fallbacks.
  ```ts
  import { Fraunces } from 'next/font/google';
  export const brand = Fraunces({ subsets: ['latin'], variable: '--font-brand', display: 'swap', axes: ['opsz'] });
  // <html className={brand.variable}>
  ```
- Elsewhere: one CSS2 URL with `&display=swap`, both preconnects, `latin` subset only unless content needs more.
  ```html
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  ```
- WOFF2 only; one variable file; request only the axes and weight range in use.
- Kill layout shift with a metric-matched fallback (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`; tools: next/font, Fontaine, Capsize).
- `font-display: optional` for body-only fonts on slow-network audiences. Preload sparingly. SVG icons, never icon fonts.

---

## 7. Spacing, layout, elevation, radius

### 7.1 Spacing
- 4px base. Allowed steps only: **4, 8, 12, 16, 24, 32, 48, 64, 96, 128**. Adjacent steps differ by ≥ 25%. No 14, 17, 22, 36/38/40 drift.
- Proximity: gap inside a group < gap between groups. Typical: 8 label→control, 16 field→field, 24–32 group→group, 48–96 section→section.
- More space above a heading than below it.
- Start with too much whitespace, then remove.
- Fluid section padding: `--space-section: clamp(3rem, 2rem + 4vw, 6rem);`.
- Vary section padding by role (hero ≠ FAQ ≠ footer); identical padding everywhere is a tell.
- Use `gap` with flex/grid. No margins for sibling spacing in components. Use rem for padding, not em.

### 7.2 Layout
- Flexbox for 1-D, Grid for 2-D, intrinsic sizing over JS measurement. No floats or absolute positioning for layout.
- Content-driven responsive grids: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));`.
- Prose ≤ 65ch. App shell max width 80rem (1280px). Fixed px widths for sidebars; `max-width` for flexible columns.
- Breakpoints (Tailwind defaults): 640 / 768 / 1024 / 1280 / 1536. Prefer fluid type and space plus container queries (`@container`) over many breakpoints.
- Prefer asymmetric splits (7+5, 8+4, 60/40) and one large plus two small over three equal cards.
- Left-align body text. Centre only short hero lines.
- Full-height sections: `min-height: 100dvh` (never `100vh`/`h-screen`; mobile hero 70–80dvh).
- Respect safe areas: `padding-inline: max(1rem, env(safe-area-inset-left));`.
- Align every element intentionally to a grid line, baseline or edge; optical nudges of ±1px are fine. Align text by baseline, not centre.

### 7.3 Elevation
- Light mode: a 5-level shadow scale. Layer ≥ 2 shadows (ambient + direct), positive y offset, little x, tinted to the surface hue, never pure black.
  ```css
  --shadow-color: color-mix(in oklab, var(--ink) 100%, transparent);
  --shadow-sm: 0 1px 2px color-mix(in oklab, var(--ink) 8%, transparent);
  --shadow-md: 0 1px 2px color-mix(in oklab, var(--ink) 6%, transparent),
               0 4px 8px color-mix(in oklab, var(--ink) 8%, transparent);
  --shadow-lg: 0 2px 4px color-mix(in oklab, var(--ink) 6%, transparent),
               0 8px 16px color-mix(in oklab, var(--ink) 8%, transparent),
               0 16px 32px color-mix(in oklab, var(--ink) 6%, transparent);
  ```
  Higher elevation means larger offset and blur and lower opacity per layer.
- Dark mode: elevation = lighter surface + 1px light border (§2.5).
- Pair shadows with a 1px `--border` (or transparent border) so boundaries survive forced-colours mode.
- Fewer borders: separate with spacing or a background shift first.

### 7.4 Radius
- **Concentric rule: inner radius = outer radius − padding** (floor 0). Card `--radius-xl` 24px with 8px padding → inner image 16px. Child radius is never larger than its parent.
  ```css
  .card { --r: var(--radius-xl); --p: 0.5rem; border-radius: var(--r); padding: var(--p); }
  .card > .media { border-radius: max(0px, calc(var(--r) - var(--p))); }
  ```
- Vary radius by role: inputs/buttons `--radius-md`, cards `--radius-lg`, sheets/modals `--radius-xl`, avatars and pills full. One radius on everything is a tell.
- Match the font's character: geometric/rounded fonts (Unbounded, Bricolage) tolerate larger radii; editorial serifs (Fraunces, Newsreader) and Manrope sit better with small radii.

### 7.5 Data, health and dashboard screens
- **One big number per screen.** Each screen or card group gets one dominant metric (e.g. "5.4 mmol/L"), set at `--step-5` or larger, weight 600–700, `tabular-nums`, with its unit smaller and in `--muted`, and its delta ("+0.3") next to it with icon and sign, not colour alone. Everything else on the screen is visibly secondary. Twelve equal KPI tiles is the anti-pattern.
- **Segmented pills for view switching** (Compare / Patterns, Day / Week / Month): `role="tablist"` or a radio group, active segment filled `--accent` + `--on-accent` (or `--ink` + `--ink-alt`), 44px tall on touch, sliding indicator animated with `transform` only.
- **Comparison cards** for choices or before/after ("Toast vs Oatmeal"): two equal columns, the same metric in the same position, the difference stated in words.
- **Real imagery over icons** when the subject is physical (food, devices, places, people). Emoji and generic illustrations never stand in for content.
- **Group by meaning, not by boxes** (§14.1): a single container with internal spacing beats a grid of bordered mini-cards.
- **Health and finance tone**: these needn't look clinical. A dark base with one signature treatment (§14.0) is allowed, but readings, ranges and alerts still follow §2.4 and §13.

---

## 8. Component states and touch targets

### 8.1 State checklist (every interactive component)

| State | Implementation |
|---|---|
| Rest | tokens only |
| Hover | inside `@media (hover: hover) and (pointer: fine)`; colour/lightness change only, **no layout shift** |
| Focus-visible | `outline: 2px solid var(--focus); outline-offset: 2px;` never removed; `:focus-within` for groups |
| Active/pressed | `transform: scale(0.97)` (0.95–0.98), 100–160ms, or `--accent-down` |
| Disabled | `[disabled], [aria-disabled="true"]`: reduced contrast, `cursor: not-allowed`, no hover; still readable |
| Loading | `aria-busy="true"`, width locked, inline spinner prefixes or replaces label, double-submit blocked |
| Error | `aria-invalid="true"`, danger border + message linked by `aria-describedby` |
| Success | icon + text confirmation, auto-dismiss ≥ 4s or persistent |
| Empty | icon or small illustration, one-line explanation, one primary action |
| Skeleton | identical dimensions to loaded content |
| Overflow | long names, 0 items, 1 item, 1,000 items, missing image, RTL/long translations |

Hover, active and focus must each have more contrast than rest.

### 8.2 Forms
- Keep submit enabled until submission starts; then disable it with a spinner (and an idempotency key). Never pre-disable an incomplete form.
- On submit errors: show the message next to the field **and** in a summary at the top, focus the first error, keep the user's input.
- Error copy says how to fix: "Enter your email address", not "Invalid input" / "Oops" / "This field is required".
- Markup: `<label for>` + hint + `<p id="x-error"><span class="sr-only">Error:</span> …</p>` + `aria-describedby="x-hint x-error"`.
- Set `name`, `autocomplete`, `inputmode`; `autocomplete="one-time-code"` for OTP; `spellcheck="false"` on email/code/username; trim input; Enter submits single-field forms, ⌘/Ctrl+Enter submits textareas; warn before leaving with unsaved data.
- Destructive actions: undo window or explicit confirmation naming the object.

### 8.3 Touch targets
- Minimum **24×24 CSS px** everywhere (WCAG 2.2 AA); **44×44** for primary and touch controls; Android 48dp with 8dp spacing.
- Expand small icon hit areas without changing visuals:
  ```css
  .icon-btn { position: relative; }
  .icon-btn::after { content: ""; position: absolute; inset: -10px; }
  ```
- `touch-action: manipulation` on controls; set `-webkit-tap-highlight-color` intentionally.
- Icon-only buttons need `aria-label`. One SVG icon set (Lucide or Phosphor), one stroke width matched to text weight.

---

## 9. Loading states

### 9.1 Timing rules
- Don't show a loader before **150–300ms**; once shown, keep it **≥ 300–500ms** to avoid flashes.
- Mutations (POST/PATCH/DELETE) should feel done in < 500ms; use optimistic UI where safe.
- Waits over ~10s: switch to determinate progress or named steps.
- Loaders use `currentColor` / palette tokens, never a new hue or a gradient.
- A11y: wrap the region in `aria-busy="true"`; announce with `role="status"` (polite); determinate bars use `role="progressbar"` with `aria-valuenow/min/max`.
- `prefers-reduced-motion: reduce` → static frame or a slow opacity pulse, never spinning.
- Pause off-screen or hidden-tab animations (IntersectionObserver / `visibilitychange`).

```css
.loader { color: currentColor; animation: spin 0.8s linear infinite; }
.delay-show { animation: appear 0s 250ms both; } /* render hidden, reveal after 250ms */
@keyframes appear { from { visibility: hidden; } to { visibility: visible; } }
@media (prefers-reduced-motion: reduce) { .loader { animation: pulse 2s ease-in-out infinite; } }
```

### 9.2 Loader decision table (the 20 loaders)

| Situation | Use | Never |
|---|---|---|
| Content with known layout (lists, cards, tables, profile) | **Skeleton Shimmer** (mirrors final layout exactly) | spinner in the middle of an empty page |
| Measurable progress (upload, export, import, install) | **Percent Bar** (determinate, with value text) | indeterminate anything |
| Route or page transition | **Indeterminate Bar** (thin, top edge) | full-screen overlay |
| Button or inline action of unknown short duration | **Spinner Arc** (pick one spinner style per product; **Spoke Spinner** only if the product leans iOS-native) | two spinner styles in one product |
| Chat: waiting for first token / other user typing | **Typing Dots** | Bouncing Dots as a duplicate style |
| AI status label while working ("Searching docs…") | **Text Shimmer** on the label | shimmer on body paragraphs |
| Live, listening, recording, connection alive | **Pulse Rings** (small, status-sized) | as a page loader |
| Audio playing or voice input level | **Equalizer Bars** | generic loading |
| Goal or capacity that really fills | **Liquid Fill**, **Battery Charge** (literal charging only) | indeterminate waits |
| Splash, onboarding, 404, brand moment (once) | Orbit, Dot Grid Wave, Infinity Trail, Square Morph, Flipping Square, Chasing Squares, Bouncing Ball | routine product loading |
| Anything | — | **Gradient Ring** (gradient + glow tell) as a default loader |

### 9.3 AI and agent status: Thinking Orbs
For agent and chat UIs, show **what** the agent is doing, not a generic spinner. Use `thinking-orbs` (MIT, React and React Native, 2D canvas, monochrome: it inherits ink/surface, so it fits a 3-colour palette).

```tsx
import { ThinkingOrb } from 'thinking-orbs';
<div role="status" aria-live="polite" className="flex items-center gap-2 text-muted">
  <ThinkingOrb state="searching" size={20} theme="auto" aria-label="Searching your documents" />
  <span>Searching your documents…</span>
</div>
```

| Agent activity | `state` |
|---|---|
| Running a tool, code or job | `working` |
| Web, doc or file search | `searching` |
| Reasoning or planning | `solving` |
| Voice input | `listening` |
| Opening a session or connection | `connecting` |
| Combining several sources or sub-agents | `weaving` |
| Streaming or writing the answer | `composing` |
| Idle, awaiting the user | `breathing` |
| Building a layout, file or artifact | `shaping` |

Size 64 for the chat avatar, 20 inline with text. Always pair the orb with a text label. The component already handles reduced motion (static frame), off-screen pausing and `role="img"`; don't override those.

---

## 10. Navigation patterns

| Information architecture / context | Pattern |
|---|---|
| ≤ 5 top-level destinations, mobile app | bottom tab bar (3–5 items, icon + label) |
| ≤ 7 destinations, marketing site | top bar with inline links; collapses to a menu < 768px |
| Product app with 5–15 sections | persistent sidebar; collapses to a **liquid rail** (compact icons, animated active indicator) on narrow desktops |
| Deep site map, many nested levels | **drill-down menu** (one level per panel, back button, breadcrumb title) |
| One-handed mobile use | **edge swipe** drawer, plus a visible button alternative |
| Portfolio or small site (≤ 6 pages) | **full-screen menu** (large type, signature moment allowed) |
| Recently used screens matter (multi-tasking) | **3D stack** / recents switcher |
| Account, profile, settings, notifications | **end drawer** on the trailing side |
| Multi-org or multi-team apps (Slack-like) | **workspace switcher** at the top of the sidebar |
| Long menus, power users, many entities | **search-first navigation** / ⌘K command palette |

More mobile options (collapsing title, floating pill, search above the keyboard, long-press shortcuts) and their conditions: references/interaction-patterns.md §10. Hover menus, submenus and hover cards must use a safe area, not a close delay: §6 there.

Rules for every pattern:
- Active item: `--accent` indicator + weight change + `aria-current="page"`.
- Every swipe or drag has a click and keyboard alternative.
- Drawers and menus: focus moves in, `Esc` closes, focus returns to the trigger, background is `inert`, `overscroll-behavior: contain`.
- Sticky headers never cover focused elements; set `scroll-margin-top` on anchor targets.
- Provide a "Skip to content" link.
- Liquid-rail indicator animates `transform` only, 200–250ms, `--ease-out`; static under reduced motion.

---

## 11. CSS polish rules

1. **Concentric corners**: inner radius = outer radius − padding (§7.4).
2. **Alpha borders**: `border: 1px solid color-mix(in oklab, var(--ink) 12%, transparent)` (or `rgb(0 0 0 / 0.12)`), never an opaque grey hex, so borders blend on any surface.
3. **OKLCH palettes**: derive tints and states in OKLCH, never HSL `lighten()`.
4. **OKLCH gradients**: `linear-gradient(90deg in oklch, var(--accent), var(--accent-up))` avoids grey, muddy midpoints. Use rarely (§14).
5. **Icon stroke matches text weight**: 400 text → 1.5px stroke; 500–600 → 1.75–2px. Size icons to the text's cap height (~1em–1.25em).
6. **Carousel edge fade**: `mask-image: linear-gradient(90deg, transparent, black 15% 85%, transparent);`. For fading into a dark solid colour, prefer a background gradient overlay (masks can band).
7. **Icon swap**: cross-fade with blur on the outgoing icon, `filter: blur(4px); opacity: 0; scale: .8`, 150–200ms; skip under reduced motion.
8. **Dark depth**: lighter surfaces for elevation (§2.5).
9. **Viewport height**: `100dvh` / `min-h-dvh`, never `100vh` (mobile Safari toolbars).
10. **Product shots on white**: `mix-blend-mode: multiply` on light tinted surfaces so the white background vanishes. Only on light surfaces; on dark, use a transparent PNG/WebP.

Also:
- Use `…` not `...`, curly quotes, `&nbsp;` between number and unit (`10&nbsp;MB`), `translate="no"` on brand names and code.
- Explicit `width`/`height` on images; `aspect-ratio` on media boxes.
- `<meta name="theme-color" content="…">` matching `--surface`.
- Set `background-color` and `color` explicitly on `<select>` (Windows).
- Never disable zoom (`user-scalable=no`, `maximum-scale=1`), paste or text selection.
- Long lists: virtualize or `content-visibility: auto`.

---

## 12. Motion

### 12.1 Tokens

```css
:root {
  --dur-press: 120ms;  --dur-fast: 150ms;  --dur-base: 200ms;
  --dur-slow: 300ms;   --dur-modal: 400ms;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);       /* entering, most UI */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);   /* on-screen movement */
  --ease-exit: cubic-bezier(0.3, 0, 1, 1);          /* leaving */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
}
```

### 12.2 Rules

| Element | Duration | Easing |
|---|---|---|
| Button press | 100–160ms | ease-out |
| Tooltip / small popover | 125–200ms (instant for subsequent tooltips in a group) | ease-out |
| Dropdown / select | 150–250ms | ease-out |
| Modal / drawer | 200–400ms (exit faster than enter) | drawer / ease-out |
| Page-load reveal (once) | stagger 30–80ms per item, ≤ 6 items | ease-out |
| Progress / marquee | constant | linear |

- Most UI motion stays **< 300ms**.
- Animate **only `transform` and `opacity`** (and `filter` sparingly). Never `width/height/top/left/margin/padding`. **Never `transition: all`**.
- Enter from `scale(0.95)` + `opacity: 0`, never `scale(0)`. Popovers grow from their trigger (`transform-origin`); modals from centre.
- Don't use `ease-in` for entering UI. Avoid bounce; if you need a spring, keep bounce 0.1–0.3.
- No animation on actions repeated 100+ times a day, or on keyboard-initiated actions.
- Motion must be interruptible. CSS first, then WAAPI, then a JS library (Motion for React).
- One orchestrated moment per page beats fade-up on every section. No hover lift on every card.
- Hit 60fps or don't animate.
- Reduced motion: swap movement for a short fade; don't strip all feedback.
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important;
      transition-duration: .01ms !important; scroll-behavior: auto !important; }
  }
  ```
- View Transitions: same-document is Baseline; cross-document is progressive enhancement only (no Firefox):
  ```css
  @media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }
  ```
- Scroll-driven animations are Baseline (Oct 2026); still guard with `@supports (animation-timeline: view())`. Decorative only, at most one per page.
- Autoplaying motion over 5s needs pause/stop. Use `<video autoplay muted loop playsinline>`, not GIFs.

---

## 13. Accessibility

### 13.1 Rules
- WCAG 2.2 AA is the floor. Text **4.5:1**; large text (≥ 24px, or ≥ 18.66px bold) **3:1**; UI boundaries, focus indicators, icons and chart marks **3:1**. Thresholds don't round: 2.99 fails.
- APCA as a second opinion only (body Lc ≥ 75, secondary Lc ≥ 60). Ship colours that pass WCAG 2. APCA is not part of WCAG 3, whose contrast method is still undecided.
- Semantic HTML first: `<button>`, `<a href>`, `<dialog>`, `<details>`, `popover`, `<label for>`. No `div` buttons; forced-colours system colours only map to native semantics.
- Visible `:focus-visible` on everything focusable; never `outline: none` without a replacement; focus is never hidden under sticky UI.
- Follow WAI-ARIA Authoring Practices keyboard patterns for menus, tabs, dialogs, comboboxes.
- Colour is never the only cue (state, links, chart series, required fields).
- Text must survive 1.5 line-height, 2× paragraph spacing, 0.12em letter-spacing and 0.16em word-spacing.
- Honour `prefers-reduced-motion`, `prefers-color-scheme`, `forced-colors`:
  ```css
  @media (forced-colors: active) {
    .card, .btn { border: 1px solid CanvasText; }   /* shadows are removed in this mode */
    .icon { forced-color-adjust: auto; }
  }
  ```
- Images: meaningful `alt`; decorative `alt=""`. Icon-only buttons get `aria-label`.
- Live updates (toasts, agent status) use `role="status"` / `aria-live="polite"`; errors that block use `role="alert"`.
- Autofocus only on desktop with a single primary input.

### 13.2 Computed contrast for the six palettes (WCAG 2, verified)

| Palette | Main vs Second (body text) | Loud on Main | Loud on Second | Best text on Loud | Verdict |
|---|---|---|---|---|---|
| lowtide | **11.8** | **9.0** | 1.3 | Oxblood 9.0 | Sun works as text on Oxblood; on Oat bands Sun is fill-only + border |
| tidelog | **14.9** | **13.2** | 1.1 | Midnight 13.2 | Mint fine on Midnight; fill-only on Frost |
| northbank | **10.8** | **2.4 (fails)** | 4.6 | Navy 4.6 | **Coral never as text or focus ring on Ice**; Coral only as a fill with Navy text; on Navy bands Coral text passes |
| halden | **13.7** | **5.3** | 2.6 | Limestone 5.3 (white 6.7) | Klein Blue fine as text on Limestone; lift L for Graphite/dark |
| waypoint | **6.2** | **4.8** | 1.3 | Cobalt 4.8 | Yellow passes on Cobalt; fill-only on Tile White; muted mix ≥ 88% |
| tailwise | **14.8** | **4.0 (large/bold only)** | 3.7 | White 4.63 (Butter 4.0) | **Violet text only ≥ 24px or ≥ 18.66px bold**; white label on Violet buttons |

Derived-token checks (oklab mixing): `--muted` at 80% ink ≥ 4.66:1 on Main and ≥ 7.0:1 on Second for five palettes; waypoint needs 88% (4.73 on Tile White, 5.24 on Cobalt). `--border-control` at 60% ink ≥ 3.36:1 on every Main. `--border` at 16% is ~1.5:1 and is **decorative only**; never the sole boundary of an input.

### 13.3 Contrast check script

```js
// scripts/contrast.mjs — node scripts/contrast.mjs '#5A010E' '#F2E6D4'
const hex = h => h.replace('#', '').match(/../g).map(x => parseInt(x, 16) / 255);
const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = h => { const [r, g, b] = hex(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const [a, b] = process.argv.slice(2);
const r = ratio(a, b);
console.log(r.toFixed(2), r >= 4.5 ? 'AA text' : r >= 3 ? 'large text / UI only' : 'FAIL');
```

For tokens built with `color-mix()` or OKLCH, check the rendered page with axe (e.g. `@axe-core/playwright`) or convert with culori/colorjs.io first.

---

## 14. AI-slop ban list

Bans go stale: banning one default pushes the model to the next one. So derive every choice from the subject and palette, and treat this list as a check, not a recipe. An explicit brief overrides any item.

### 14.0 Deliberate signature exception (gradients and glass)
Gradients and glass are banned **as defaults**, not absolutely. A well-executed health app (rondesignlab's "Aera") uses violet gradients and glass controls on a dark base and still reads as world-class, because they are a chosen signature rather than filler. Allow them only when **all** of these hold:
1. **Documented**: written into `DESIGN.md` as the page's one signature element, with the reason it fits the subject.
2. **Single hue family**: the gradient stays inside the Loud hue (`linear-gradient(135deg in oklch, var(--accent), var(--accent-up))`), so it adds no fourth colour. No multi-hue purple→blue→pink sweeps.
3. **Confined**: on the hero object or the key data element (the big number tile, the device visual), **one per screen region**. Never on every card, never as page background wallpaper.
4. **Grounded**: paired with real content (photography, real data), not stock blobs or abstract orbs.
5. **Accessible**: text on gradient or glass still passes §13.2 at the gradient's worst point. Glass needs a solid fallback under Reduce Transparency and forced colours, and an opaque backing behind any body text.

Anything outside these conditions stays a BLOCKER (gradients) or MAJOR (glass) below.

### 14.1 Dashboard fix pass (credit: @nuhushaik, "7 fixes for AI dashboards")
Run these seven fixes on every dashboard or app screen an AI produced, in this order:

| # | Fix | Implementation |
|---|---|---|
| 1 | Remove the purple gradient | neutral `--surface` / `--raised`; Loud only on the one key element (§14.0 exception aside) |
| 2 | Real icons, not emoji | one SVG set, stroke matched to text weight (§11.5) |
| 3 | Delete useless badges | a badge must carry state or a count the user acts on; "New", "Pro" or "AI" chips with no meaning go |
| 4 | Flatten nested cards | no card inside a card; use spacing, a divider or `--raised` inside one container |
| 5 | Group related items | proximity (8–16 inside, 24–48 between groups) instead of extra boxes |
| 6 | Match corner radius | concentric: inner = outer − padding (§7.4) |
| 7 | Stop looping animations | animate only in response to user action or a real state change; loaders only while loading |

The result should be calm, flat and neutral, with one emphasised element (for example a single `--surface-alt` or accent card holding the primary metric).

### BLOCKER (must fix before showing the user)
| Tell | Do instead |
|---|---|
| Purple/indigo-to-blue gradients; any `indigo-500`/`violet-*` default (unless it meets every §14.0 condition) | the palette's Loud, solid |
| Meaningless badges, nested cards, looping idle animations on dashboards | §14.1 fix pass |
| A 4th brand colour, raw hex in components, Tailwind default palette classes | tokens from §4 only |
| Text failing contrast (e.g. Coral text on Ice, small Violet text on Butter, grey placeholder below 4.5:1) | §13.2 pairs |
| Missing or removed focus states; `outline: none` with no replacement | `:focus-visible` ring |
| Emoji as functional icons or in headings | one SVG icon set |
| Lorem ipsum, "Jane Doe", "Acme", invented stats or addresses | real or clearly marked sample content |
| Hover-only interactions on touch; drag/swipe with no alternative | click + keyboard paths |
| Mixed icon styles or stroke widths | one set, matched stroke |
| Missing loading, empty and error states | §8, §9 |
| `user-scalable=no` / disabled zoom | remove |

### MAJOR
| Tell | Do instead |
|---|---|
| Inter (or Roboto/Open Sans/Lato/Arial/Space Grotesk) by default | palette font (§6.2) |
| Centred hero with gradient headline text + two equal buttons | left-aligned or split hero, one primary + one secondary |
| Marketing hero built from a row of big-number/small-label stats | the subject's most characteristic content (dashboards are different: one dominant metric per screen, §7.5) |
| Three identical icon-tile feature cards; rounded-square icon tile above every heading | asymmetric layout, varied spans, real imagery or none |
| Fade-up on every section; hover lift on every card | one orchestrated moment |
| `transition: all`, linear/default easing, animating width/height | §12 |
| Glassmorphism, glow, animated rainbow borders on multiple panels | at most one, documented per §14.0, only where translucency means something |
| Generic copy ("Scale without limits", "Unlock", "Empower", "Leverage", "Transform") | specific, product-only claims in sentence case |
| Round-number stats ("10x", "100+") | specific figures, sourced |
| Spinner where a skeleton fits | §9.2 |
| `100vh`/`h-screen` heroes on mobile | `100dvh`, 70–80dvh |
| **Second-wave clichés (2026):** cream/"AI beige" (`#F4F1EA`-like) page + terracotta accent; near-black + acid green or vermilion accent; broadsheet layout with hairline rules; italic serif display headline with one accented word; tracked-out uppercase eyebrows over every section; hero eyebrow chips/pills; numbered section labels ("01 —") for non-sequences; "WORD — fragment" labels; middle-dot meta strings; monospace data labels as decoration; trailing arrows on every link; side-tab coloured left borders on cards; nested cards; pulsing status dots as decoration | derive structure from content; uppercase only for functional labels; numbering only for real sequences |

Palette-specific risks: **tidelog** (Midnight + Mint) is close to the "near-black + acid green" cliché, so use it where the subject is technical, and make the signature element something other than glowing mint. **lowtide**'s light swap (Oat page) drifts toward "AI beige"; keep Oxblood as the 60%. **Fraunces** headlines: avoid the italic-accent-word treatment.

### MINOR
| Tell | Do instead |
|---|---|
| Same radius on everything (e.g. 12px) | radius by role (§7.4), concentric nesting |
| Identical card heights and section padding everywhere | vary by role and content |
| Title Case Everywhere | sentence case |
| Display font under 24px; display headlines over 4 lines | resize or rewrite |
| `...` instead of `…`; straight quotes | typographic characters |
| Default-styled toasts, modals, charts | apply tokens |
| Opaque grey borders | alpha borders |

The canonical slop fingerprint is purple gradient + Inter + centred hero + three cards. Any two together is a BLOCKER for the page as a whole.

---

## 15. Final quality gate

### 15.1 Checklist (all must be true)
```
[ ] Exactly 3 brand colours + derived tints; state colours only on state elements, with icon + label
[ ] Loud ≤ ~10% of each viewport screenshot; Second ~20–35%
[ ] Every text/background pair passes §13.2 (or the contrast script); input borders ≥ 3:1
[ ] One font family (+ system mono if needed); ≤ 3 weights; type from the scale tokens only
[ ] Spacing only from 4/8/12/16/24/32/48/64/96/128; radii concentric and varied by role
[ ] Every interactive element: hover (pointer-gated), focus-visible, active, disabled, loading
[ ] Empty, error, loading (correct loader per §9.2), long-content states exist
[ ] Hit areas ≥ 24px, ≥ 44px on touch; inputs ≥ 16px on mobile
[ ] Navigation pattern matches §10; works by keyboard; Esc closes overlays
[ ] Motion: transform/opacity only, < 300ms typical, reduced-motion variant present
[ ] Dark mode via tokens + color-scheme; no pure #000/#FFF; elevation via lighter surfaces
[ ] Forced-colours screenshot shows all boundaries
[ ] Screenshots at 375/768/1280/1440/1920, light + dark: no overflow, no overlap
[ ] Dashboards: §14.1 seven-fix pass done; one big number per screen (§7.5)
[ ] Any gradient/glass meets every §14.0 condition and is recorded in DESIGN.md
[ ] Separation by space and surface first; borders only on inputs and for state (references §1)
[ ] Tables: ≤ 3 inline row actions + overflow menu; numbers right-aligned; no vertical rules
[ ] Dialogs and buttons name the outcome ("Address is correct", "Pay $48.00"), never Yes/No/Submit
[ ] Submenus and hover cards keep a five-point safe area; no close delay
[ ] No §14 BLOCKER or MAJOR remains; DESIGN.md updated
```

### 15.2 Grep gate (run from repo root; every hit is fixed or justified)

```bash
SRC=src   # adjust (app/, components/, …)

# 1 raw colours outside the token file
rg -n --glob '!**/tokens.css' -e '#[0-9a-fA-F]{3,8}\b' -e '\b(rgb|rgba|hsl|hsla)\(' $SRC
# 2 Tailwind default palette classes and arbitrary colour/size values
rg -n -e '\b(bg|text|border|ring|from|via|to|fill|stroke|outline|shadow)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b' $SRC
rg -n -e '-\[#' -e '-\[[0-9.]+(px|rem)\]' $SRC
# 3 off-scale spacing in CSS
rg -n -P '(margin|padding|gap)[^;]*\b(?!(0|4|8|12|16|24|32|48|64|96|128)px)\d+px' $SRC
# 4 banned / default fonts
rg -n -i -e '\bInter\b' -e 'Roboto' -e 'Open Sans' -e '\bLato\b' -e 'Space Grotesk' -e 'Poppins' -e 'Montserrat' $SRC
# 5 motion
rg -n -e 'transition:\s*all' -e '\btransition-all\b' -e 'transition[^;]*(width|height|top|left|margin|padding)' $SRC
rg -L 'prefers-reduced-motion' $(rg -l -e '@keyframes' -e 'animation:' $SRC)   # files animating without a reduced-motion guard
rg -n -e 'infinite' -e '\banimate-(pulse|bounce|ping|spin)\b' $SRC   # looping animations: allowed only on active loaders
rg -n -e 'linear-gradient' -e 'radial-gradient' -e '\bbg-gradient-' $SRC   # each must meet §14.0
# 6 focus removal
rg -n -e 'outline:\s*(none|0)\b' -e '\boutline-none\b' $SRC        # each needs a :focus-visible replacement
# 7 viewport + zoom
rg -n -e '\b100vh\b' -e '\bh-screen\b' -e 'user-scalable=no' -e 'maximum-scale=1' $SRC
# 8 slop signatures
rg -n -e 'bg-clip-text' -e 'background-clip:\s*text' -e 'backdrop-blur' -e 'F4F1EA' $SRC
rg -n -i -e 'lorem' -e 'ipsum' -e 'Jane Doe' -e 'John Doe' -e '\bAcme\b' -e 'unlock' -e 'empower' -e 'leverage' $SRC
rg -n -P '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]' $SRC                 # emoji in UI source
# 9 accessibility smells
rg -n -P '<div[^>]*onClick' $SRC                                      # div buttons
rg -n -P '<img(?![^>]*\balt=)' $SRC                                   # images without alt
rg -n -P '<img(?![^>]*\bwidth=)' $SRC                                 # images without dimensions
rg -n -P '<button[^>]*>\s*<(svg|Icon)' $SRC                           # icon-only buttons: confirm aria-label
# 10 typography polish (expect false positives from JS spread syntax; check copy only)
rg -n -P '>[^<{]*\.\.\.[^<]*<' $SRC
```

Lint (optional, persistent): `stylelint-declaration-strict-value` to force `var(--…)` for `color`, `background-color`, `border-color`, `fill`, `gap`, `padding`, `margin`, `border-radius`; a "no base tokens" rule (Mozilla's `no-base-design-tokens` pattern) so components can't reference `--main/--second/--loud`; `stylelint-gamut` if you use P3 values. Run the screenshot script and axe after the grep gate, and paste the outputs as evidence of completion.

---

## Sources

- Upscale Creative Club, "3 Colours + 1 Font" guide (palettes, 60/30/10 roles, fonts): https://upscalecreativeclub.com/3-colours-1-font
- @zeeuiux Reel promoting the guide: https://www.instagram.com/p/DgPxpd2A4lQ/
- @charles.unemployed Reel, CSS rules for AI agents: https://www.instagram.com/charles.unemployed/reel/DfxOhZmyLXz/
- @ale.uiux Reel, side navigation patterns part 2: https://www.instagram.com/ale.uiux/reel/Df-W1XtJGLA/
- @quditmind.ai post on Thinking Orbs: https://www.instagram.com/p/DgAGpgpT-jN/ · repo https://github.com/Jakubantalik/thinking-orbs · demo https://orbs.jakubantalik.com/
- @crownzdesigns Reel, 20 loading animations: https://www.instagram.com/p/Df1oZNBBOUw/
- @nuhushaik Reel, 7 fixes for AI-generated dashboards: https://www.instagram.com/nuhushaik/reel/DfVio6bBWl1/
- @rondesignlab Reel, "Aera" glucose app case study (signature gradients/glass, one big number): https://www.instagram.com/rondesignlab/reel/DfrSINrxjLa/
- Vercel Web Interface Guidelines: https://vercel.com/design/guidelines
- Anthropic frontend-design SKILL.md: https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md · blog: https://claude.com/blog/improving-frontend-design-through-skills · Agent Skills best practices: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices
- Claude Code best practices (screenshots, verification): https://code.claude.com/docs/en/best-practices
- Radix Colors scale roles: https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
- Evil Martians, OKLCH in CSS: https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl
- Tailwind CSS v4 blog and theme variables: https://tailwindcss.com/blog/tailwindcss-v4 · https://tailwindcss.com/docs/theme
- Linear UI redesign (LCH, 3-input themes): https://linear.app/now/how-we-redesigned-the-linear-ui
- Apple HIG, Dark Mode and Typography: https://developer.apple.com/design/human-interface-guidelines/dark-mode · https://developer.apple.com/design/human-interface-guidelines/typography
- W3C WCAG 2.2 Understanding docs: non-text contrast https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html · target size https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html · text spacing https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html · focus appearance https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html
- Adrian Roselli, WCAG 3 contrast status (Apr 2026): https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html · APCA in a Nutshell: https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html
- Utopia fluid type: https://utopia.fyi/type/calculator/ · https://utopia.fyi/blog/designing-with-fluid-type-scales/
- Material 3 type tokens (androidx source): https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/TypeScaleTokens.kt · M3 motion tokens: https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md
- Refactoring UI (reader notes) and palette preview: https://rjseymour66.github.io/webdev/refactoring-ui/ · https://www.refactoringui.com/previews/building-your-color-palette
- Butterick's Practical Typography: https://practicaltypography.com/summary-of-key-rules.html
- web.dev font best practices: https://web.dev/articles/font-best-practices · Chrome font fallbacks: https://developer.chrome.com/blog/font-fallbacks · Next.js fonts: https://nextjs.org/docs/app/getting-started/fonts
- MDN text-wrap, forced-colors, relative colours: https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap · https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors · https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Colors/Using_relative_colors
- Emil Kowalski, Great animations: https://emilkowal.ski/ui/great-animations · skill mirror: https://tessl.io/registry/skills/github/emilkowalski/skill/emil-design-eng
- Josh W. Comeau, Designing beautiful shadows: https://www.joshwcomeau.com/css/designing-shadows/
- GOV.UK Design System, error message: https://design-system.service.gov.uk/components/error-message/
- W3C DTCG first stable spec (2025.10): https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/
- Impeccable (slop detector, critique/audit): https://impeccable.style/ · Laith0003 anti-slop ban list with severities: https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list · Kosta Canatselis, Spot the Slop: https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c
- OneRedOak design-review workflow: https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/README.md · Interface Design (persistent system.md): https://raw.githubusercontent.com/Dammyjay93/interface-design/main/README.md
- Happycapy Skill Arena (skill comparison, directional): https://happycapy.ai/skill-arena/frontend-design
- Reels read on 2026-12-13 for `references/interaction-patterns.md` (frames plus transcribed narration): @designmotionhq, borders https://www.instagram.com/designmotionhq/reel/Dgsz_x1Bd42/ · @ariakitjs, hover menus https://www.instagram.com/ariakitjs/reel/DgdtYwuCZlV/ · @ux_movement, table actions https://www.instagram.com/ux_movement/reel/DggE2EKtjI0/, bulk edit https://www.instagram.com/ux_movement/reel/DfpXhcIBtAy/, dialogs https://www.instagram.com/ux_movement/reel/Dgs2IfTvI5H/, View More https://www.instagram.com/ux_movement/reel/Dgx0Rs7hXk7/ · @li.on.ai, 10 motion and UX tips https://www.instagram.com/li.on.ai/reel/Dg3ckdaxcyZ/ · plus the owner's saved recordings of @li.on.ai (11 buttons), @arshan.adili (10 navigations), @charles.unemployed (password screen; 20 design tips; 20 animation rules; 20 design laws) and @designs_by_max (visual hierarchy). Source table: `docs/knowledge/reel-lessons-2026-12-13.md`.
- web.dev Baseline posts: same-document view transitions https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available · Oct 2026 platform (scroll-driven animations) https://web.dev/blog/web-platform-10-2026

## Evidence notes

**Well sourced (primary or authoritative):** WCAG 2.2 thresholds (4.5/3:1, non-text 3:1, 24px targets, text-spacing overrides, focus appearance); APCA not being part of WCAG 3 (Roselli, W3C drafts); OKLCH rationale, relative colour and `color-mix()` syntax and support (Evil Martians, MDN, caniuse); Tailwind v4 `@theme`, `@theme inline`, namespace resets and the 4px spacing base; Radix scale roles; Apple dark-mode guidance (not inverted, elevated surfaces lighter); Utopia clamp values (arithmetic checked); Material 3 type and motion tokens (androidx/MDC source); font loading (web.dev, Chrome, Next.js); Vercel's interaction, form, loader-timing and polish rules; Emil Kowalski's duration and easing values (via a registry mirror of his skill); Anthropic's skill structure, two-pass plan/critique loop and second-wave cliché list; DTCG 2025.10 status; Thinking Orbs API (README, per the user's source note).

**Computed for this skill (reproducible with §13.3):** every contrast figure in §3.1 and §13.2, including the main-vs-second and loud-on-main values supplied by the user's source note, and the extra loud-on-second, muted-mix (80%, waypoint 88%), border-control (60%), accent-hover direction, dark-mode lift and state-colour values. Mixes were computed in OKLab to match `color-mix(in oklab, …)`; browsers may differ by a few hundredths.

**From the user's Instagram sources (practitioner content, not standards):** the six palettes and fonts, the 10 CSS polish rules, the 8 navigation patterns, the 20 loader names, the 7 dashboard fixes (read from video frames of a 16-second reel), and the Aera case study behind the signature exception and the one-big-number pattern (a single agency showcase, so it is a counter-example, not evidence that gradients work generally). Two of these accounts are labelled as AI-generated content, and one commenter called the loader reel slop. Usage mappings for them are this skill's synthesis.

**From the 2026-12-13 reels (practitioner content):** every rule in `references/interaction-patterns.md`. Where a reel conflicted with this skill (bouncy toggles, liquid glass, "tint greys blue", HSL hue steps, black versus tinted text on alerts) the reference adapts it to this skill and says so. Unverified: the reel's claim that a 50 ms hover-intent delay is unnoticeable (no study named) and every px value marked *(reel)*. Several of these reels end in lead-generation offers for paid skills or plugins; none of those were used.

**Synthesized or unverified (treat as defaults to test, not facts):** the 60/30/10 rule itself (interior-design origin, no UI evidence); the token-name model and the alt-band flip; the project-type → palette table beyond each palette's single source example; Thinking Orb meanings for `weaving`, `breathing` and `shaping`; the standard nav patterns not in the reel (tab bar, top bar, sidebar); the font deny-list beyond Anthropic's list (Poppins/Montserrat overuse is unsourced, and Space Grotesk is contested); Google Fonts axis ranges in §6.2 and the `axes` option in next/font (check fonts.google.com before shipping); icon-stroke-to-weight numbers; the Unbounded long-body exception; the five conditions of the §14.0 signature exception and the §7.5 dashboard details (sizes, pill and comparison-card specs) are this skill's codification of the Aera and nuhushaik examples; the dark-mode lifts for halden/tailwise (contrast computed, but visual fit untested); severity assignments merge the Laith0003 tiers with this skill's judgement; AI-slop prevalence is designer observation with no large-sample data. Skill-format guidance recommends a SKILL.md body under ~500 lines; this single-file version is longer by request, and the sections in §9–§15 are natural candidates to move into `references/` files.
