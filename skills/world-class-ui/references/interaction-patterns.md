# Interaction patterns

Rules for the parts of an interface that `SKILL.md` covers only briefly: separation without borders, tables and bulk actions, dialogs and button copy, long lists, hover menus, password fields, button feedback, motion timing, and a set of small typographic and layout fixes. Read the section you need when building or reviewing that part.

Where these came from: 13 practitioner reels read on 2026-12-13 (frames and transcribed narration; sources in `docs/knowledge/reel-lessons-2026-12-13.md` of the skills repository). Every rule here was checked against the rest of this skill. Where a reel disagreed with it, the skill wins and the rule below says how it was adapted. Numbers marked *(reel)* are the reel's demo values, not measured standards; treat them as good starting points.

---

## 1. Separate with space and surface, not lines

A settings page with a border round every row, group and cell reads as a spreadsheet. Use one kind of separation per level.

1. **Space between groups.** 24 px *(reel)* between groups, no line; rows inside a group sit close (8 px or less), so closeness makes the group. Use the spacing scale (§7.1).
2. **A surface, not a box.** A group sits on `--raised` (one step lighter on dark, §2.5) with no outline. On dark, `zinc-900` on `zinc-950` was the demo; check the step is visible in forced-colors mode (§13).
3. **One divider per level.** Never stack a card's bottom border on a row's bottom divider.
4. **Leftover dividers are faint.** Inside a grouped surface, use a `--divider` at 6–8% ink (`color-mix(in oklab, var(--ink) 7%, transparent)`). Keep `--border` (16%) for structural edges that must hold on any background. Decorative dividers are exempt from the 3:1 rule; controls are not.
5. **Inset row dividers to the text,** not under the icon column (56 px in the demo: icon column + gap), so icon and text read as one column.
6. **Tables: horizontal rules only.** Columns are made by alignment (numbers right-aligned, §5 below), never by vertical lines.
7. **Borders mean state.** Static borders are spent on focus, selection, error and drag targets, so when one appears it carries news.
8. **Exception: inputs keep their border** at ≥ 3:1 against the surface (`--border-control`). An input with a 1.2:1 outline "looks like text" and fails WCAG 1.4.11.

Light theme: the same rules apply with ink at 6–8% black. Hover-only borders do not exist on touch; selection and focus must show without hover.

## 2. Tables with many row actions

Eight labelled buttons per row push the data columns out of view and make every label a read.

1. **Primary actions as icons, inline:** at most three (view, edit, delete is typical). Choose them from usage, not from the order the code lists them.
2. **The rest in an overflow menu** (`⋯`), opened as a text-labelled menu (`role="menu"`, arrow keys, `Esc` returns focus to the trigger).
3. **Every icon has a tooltip and an accessible name** (`aria-label`, tooltip on hover *and* focus). Touch has no hover: the name must also reach screen readers, and an unfamiliar icon gets a label or goes to the menu.
4. **Destructive inline icons** get undo or a confirmation naming the object (§8.2 of SKILL.md), because they now sit next to harmless ones.

## 3. Bulk selection and bulk edit

1. **Checkboxes set the scope.** A selected row gets a tint plus a 3 px leading accent bar (not colour alone). The header checkbox has a real indeterminate state (`checkbox.indeterminate = true`, `aria-checked="mixed"`).
2. **A selection bar appears with a live count:** "3 bookings selected" (singular for 1), "Clear selection", and actions carrying the count: "Delete 3", "Bulk edit". Announce the count in a polite live region.
3. **Expanding a row never changes the selection.** The chevron and the checkbox are separate hit targets.
4. **Edit in a side panel with the table still in view** (dimmed, not hidden). Title "Edit 3 bookings"; one collapsible section per item.
5. **Every change is marked and counted.** Changed fields get an "Edited" tag; each section header shows "2 changes"; the panel subtitle updates live ("No changes yet" → "3 changes in 2 bookings"). Save says what it does: "Save 2 bookings", disabled only while there is nothing to save.
6. **Errors say where and how to fix.** An error count in the panel header, a red-bordered section with "1 error", and the message at the field ("Seat already taken", "Economy allows up to 3").

Limit: per-item sections suit a handful of rows. For dozens or hundreds, use one shared field set ("Set meal for all 40") with a "mixed values" state per field.

## 4. Dialogs and button copy

1. **The title names the task:** "Confirm your address", not "Confirmation".
2. **Do not repeat the title as a question** in the body.
3. **Buttons name the outcome:** "Address is correct" / "Edit address", not "Yes" / "No". "Pay $48.00", not "Submit". The primary is filled, the secondary is outlined; never two equal primaries.
4. **The data being confirmed is the loudest thing in the dialog:** larger, `--ink`, on a subtle tint.
5. **Keep Delete away from Save.** In a footer, destructive actions sit at the far start (`margin-inline-end: auto`); Cancel and Save group at the end.
6. **Sentence case** for labels and buttons ("Save changes", "Email notifications"); Title Case reads as shouting and costs scanning time.
7. **A disabled button says why.** On press or focus, show the reason ("Pick a time first") in a tooltip or hint linked by `aria-describedby`. Use `aria-disabled="true"` rather than `disabled` so it stays focusable. This refines §8.2 of SKILL.md (keep submit enabled until submission): where a button must be inert, explain it.
8. **Stage the focus.** A modal dims (and may blur) everything behind it; the dialog is the only bright thing.

## 5. Long lists: "View more" versus pagination

Use **"View more"** (append the next batch) for browsing: product grids, feeds, galleries. One action, a large target, and the page does not reload.

1. Load in batches (12–24 *(reel)*), append below, and move focus to the first new item (or announce "12 more loaded").
2. Show progress: "24 of 144 products".
3. Offer "Back to top" once the list is long; say "End of list" when it ends.
4. Keep the loaded count in the URL (`?shown=48`) so back-navigation restores the position.

Keep **pagination** (or virtualised scrolling with a jump control) when people need to reach a known position, share a link to page N, or compare across pages: admin tables, search results under audit, logs. Pagination targets must still be ≥ 24×24 px with gaps (§8.3).

## 6. Hover menus, submenus, nav bars and hover cards: the five-point safe area

The problem: moving diagonally from a menu item to its submenu crosses a neighbouring item, which steals hover and closes the submenu. Nav bars have the same fault: brushing the next trigger switches the whole menu.

Rejected fixes:
- **A close delay** (300–500 ms). Forgiving, but every deliberate move feels 500 ms late.
- **The safe triangle** (pointer to the submenu's two near corners). If the pointer *stops* inside it, the item under the pointer is dead; and for a card opening below its trigger the triangle is a thin sliver that is easy to leave.

The fix (Ariakit's approach):
1. On every `pointermove`, build a polygon from **five points**: the pointer and **all four corners** of the open submenu or card.
2. While the pointer is inside the polygon, the open submenu stays open and siblings ignore hover.
3. The moment the pointer leaves the polygon, close **with no delay**.
4. If the pointer **stops** inside the polygon for **50 ms**, hand hover to the item under it.

```js
// Minimal hover intent. Run on pointermove once the pointer has left the trigger item while its
// submenu is open; `menuRect` is the submenu's getBoundingClientRect(). Set origin = null on close.
function inside(pt, poly) { // ray casting
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
let origin = null, stopTimer = 0;
function onMove(e, menuRect, closeSubmenu, hoverItemUnderPointer) {
  const p = [e.clientX, e.clientY];
  if (!origin) { origin = p; return; } // first move: no previous point to build the wedge from
  const { left: l, top: t, right: r, bottom: b } = menuRect;
  const poly = [origin, [l, t], [r, t], [r, b], [l, b]];
  origin = p; // the polygon is redrawn from the latest pointer position
  clearTimeout(stopTimer);
  if (!inside(p, poly)) { closeSubmenu(); return; }
  stopTimer = setTimeout(hoverItemUnderPointer, 50);
}
```

Use a library that already does this (Ariakit menus and hovercards, or Radix/Floating UI safe-polygon helpers) before writing your own. Keyboard and touch do not use hover: menus must open on click/Enter/Space/ArrowRight and close on `Esc`. The "50 ms is unnoticeable" claim was not cited in the reel; it matches the usual 100 ms threshold for perceived instant response.

## 7. Password and sign-up fields

1. **One field and a show/hide toggle**, no confirm field (the toggle replaces it). The toggle is a button with `aria-pressed` and a label.
2. **Reward early, punish late.** Requirements show as quiet hint text ("8+ characters with a capital, a number and a symbol"), with a neutral live count ("6 more characters"). No red while the user is still typing; validate on blur or submit.
3. **Be strict about real problems:** reject common or breached passwords with an honest message ("This password is too common").
4. **Offer a generated password,** in chunks (`4tdp-a3cV-DTyt`) with copy. Set `autocomplete="new-password"` so password managers can do this too.
5. **A visible label, not a placeholder.** Placeholders vanish on typing (applies to every input).
6. **Submit states:** "Create account" → "Creating account…" → "Account created" (§8.1 loading state).

Personality touches seen (eyes that look away, "privacy glass", dots morphing into letters) are one signature moment at most (§14.0), never the default.

## 8. Button and control feedback

1. **Respond within 400 ms** (Doherty threshold); for likes, toggles and saves, update optimistically and roll back on failure.
2. **Confirm success visibly:** the check draws, a single pulse, the label changes ("Copy code" → "Copied" with a check, back after ~2 s). Announce it in a polite live region.
3. **Pending → done in place:** a spinner in the button (width locked), then a check, then the result ("Table booked · Fri 8:30 PM").
4. **High-stakes actions** (send money, irreversible commits) may use press-and-hold or slide-to-confirm. Always provide a keyboard and switch-access path (a focused button with a confirmation step) and never use these for routine actions.
5. **Shake a field on a wrong code** only together with a text message ("That code didn't work. 2 tries left.") and a recovery link; no shake under reduced motion.
6. **Big and close targets** (Fitts): the confirm button sits near where the pointer or thumb already is; a tiny × in a far corner is the anti-pattern.
7. **Fewer choices** (Hick): a context menu of eight is cut to the three that are used; the rest go one level down.
8. **The more often something is used, the less it animates.** Command palette highlights, list navigation and keyboard actions are instant.

## 9. Motion timing (adds to §12 of SKILL.md)

| Situation | Rule |
|---|---|
| Entrances | `ease-out`; moves on screen `ease-in-out`; never linear for UI |
| Dropdowns, popovers | 150–250 ms (not 600) |
| Exits | about 20% shorter than the entrance (250 in / 200 out) |
| Popover start | `scale(0.95)` → 1, never from 0 |
| Origin | grow from the trigger (`transform-origin` at the trigger side); exit toward it |
| Lists | stagger rows 30 ms, cap the total at ~300 ms |
| Press | `scale(0.97)`, 100–160 ms (as §8.1) |
| State swaps ("Save" → "Saved") | overlap the outgoing and incoming states; no blank beat |
| Icon swaps | crossfade with scale and blur (§11.7) |
| Reveals | a mask or clip wipe beats a plain fade for an entrance |
| Same object, new size | shared-element transition (`layoutId` in Framer Motion, View Transitions API on the web); do not swap a card for a different one |
| Dragged things | track the pointer 1:1 while held, no tween; rubber-band with falling resistance past bounds |
| Travel | larger moves follow a slight arc; a moving knob may stretch ~12% |
| Bounce | no overshoot on everyday UI. A springy switch or bouncing ball is a signature moment only (§14.0) |

Everything here collapses to a fade or the final frame under `prefers-reduced-motion: reduce`.

## 10. Mobile navigation that is not the stock tab bar

Options seen, each with its condition (adds to §10 of SKILL.md):

- **Large title that collapses** into a compact bar on scroll: content-heavy detail screens.
- **Header that shrinks on scroll:** browse lists where the header holds search or filters.
- **Floating pill tab bar** over content: media and lifestyle apps with 3–5 tabs. Keep labels or `aria-label`s, and pad the content so the pill never covers the last row.
- **Action button that grows into a menu** (+ turns to ×, background dims): 3–4 create actions.
- **Search docked above the keyboard:** search-first apps, for thumb reach.
- **Long-press a tab for shortcuts:** power users only; every shortcut must also exist elsewhere.
- **Swipe between tabs / swipe back from anywhere:** always with a visible control as the alternative (§10 rule: every swipe has a click and keyboard alternative).
- **Push-over drawer** (the page shifts and scales): one signature place per app at most.

## 11. Small fixes that add up

1. Left-align multi-line text; centre only one or two short lines.
2. Headings: line-height ~1.1; body ~1.5. A heading sits closer to its own content than to the section above (`margin: 48px 0 8px` *(reel)*).
3. Body text at regular weight (400); when everything is bold, nothing is.
4. Button label about half the button's height; padding wider than tall (`10px 20px` *(reel)*).
5. Neutrals carry a little of the palette's hue (derived tints, §2.3), never a new colour. The reel's "tint greys blue" means: tint toward your main hue.
6. Text on a coloured surface uses a dark shade of that surface's hue (amber alert → dark amber text), checked for 4.5:1, not pure black. This refines §2.4: alert body text stays `--ink`; the title or inline text inside a filled state banner may use the darkened state hue.
7. Mixed sizes in one line (price and "/ month") align on the baseline.
8. Shades of one colour keep one hue (constant H in OKLCH), varying L and C.
9. Toasts get more horizontal than vertical padding.
10. Right-align numbers in tables, with `tabular-nums`.
11. Stacked label/value pairs are spaced by roughly the small text's height.
12. Empty states end with one action ("+ New project").
13. Dark mode desaturates brand colours (§2.5).
14. Layered shadows (two or three small ones) over one large shadow, on light surfaces only (§7.3).
15. One hero, two supporting elements, everything else quiet: hierarchy by size and colour intensity. On a product card: name big, price and buy button medium, the rest small.
16. Direct labels on chart lines beat a separate legend.

## 12. Laws as review questions

Use these as questions in a review, not as decoration.

| Law | Question to ask |
|---|---|
| Proximity / common region | Do spacing and shared surfaces group what belongs together, without borders everywhere? |
| Similarity | Do things that work alike look alike (all row actions one style)? |
| Von Restorff | Is exactly one thing meant to stand out (the recommended plan), and does it? |
| Serial position | Are the most important nav items first and last? |
| Tesler | What can the app fill in for the user (time zone, language, currency, one-time code from messages)? |
| Default effect | Is the safest, most common choice preselected? |
| Progressive disclosure | Can the form show its two essential fields and hide the rest behind "More options"? |
| Recognition over recall | Does search offer recent items before the user types? |
| Pareto | Do the two tools used 80% of the time get the space? |
| Occam | Can the hero lose its badge, gradient, trust row and second button? |
| Zeigarnik / goal gradient | Does setup show "3 of 5" and the next step? Does a reward show "1 more"? |
| Paradox of the active user | Is help given in place (empty-state hints) rather than as a five-step tour? |
| Peak-end | Is the finishing moment (payment sent, task done) clear and generous? |
| Prägnanz / cognitive load | Is any chart 3D, any legend separable from its lines, any screen asking the user to hold too much? |
| Aesthetic-usability | Has polish been used to hide a usability problem it should not hide? |
