# Reel lessons, 2026-12-13

The owner gave nine Instagram links and a folder of eight saved phone recordings and asked for the skills to be improved from them, with the decisions taken by the model. This is the record of what each reference was, where it went, and what was decided. The videos are not in this repository; they are other people's work.

## How they were read

- Links downloaded with `reference-to-mockups/scripts/fetch-reels.py`, which also printed each post's caption.
- Every video cut into contact sheets (one frame per second, `extract-frames.sh`): 162 sheets.
- Narration transcribed locally with `transcribe.py` (Whisper `base.en` at the time; one Hindi-English reel came out garbled, which is why the default is now multilingual).
- Four parallel agents read the sheets in groups; their reports were checked against the transcripts.
- Not checked: motion between frames, and the claims inside the reels (studies cited by name or not at all).

## Sources and where each went

| Reference | Kind | What it teaches | Went to |
|---|---|---|---|
| [@designmotionhq, "Your settings page has a dozen borders"](https://www.instagram.com/designmotionhq/reel/Dgsz_x1Bd42/) | rule | Seven rules for separation without borders; inputs keep a 3:1 border | interaction-patterns §1 |
| [@ariakitjs, hover menus](https://www.instagram.com/ariakitjs/reel/DgdtYwuCZlV/) (also saved as recording `…892`) | rule | Delay and safe triangle both fail; five-point polygon plus 50 ms stop check | §6, with code |
| [@ux_movement, 8 actions in a table row](https://www.instagram.com/ux_movement/reel/DggE2EKtjI0/) | rule | 3 primary icons, 5 in an overflow menu, tooltips | §2 |
| [@ux_movement, bulk editing](https://www.instagram.com/ux_movement/reel/DfpXhcIBtAy/) | rule | Selection with counts, edit in a side panel, changes and errors counted | §3 |
| [@ux_movement, confirmation dialog](https://www.instagram.com/ux_movement/reel/Dgs2IfTvI5H/) | rule | Task title, outcome-named buttons, data made loud | §4 |
| [@ux_movement, View More vs pagination](https://www.instagram.com/ux_movement/reel/Dgx0Rs7hXk7/) | rule | Batches, progress count, back to top | §5, with when to keep pagination |
| [@li.on.ai, 10 design tips](https://www.instagram.com/li.on.ai/reel/Dg3ckdaxcyZ/) | rule | Motion polish plus Fitts, Hick, Doherty (400 ms), frequency of use | §8, §9 |
| Recording `…785`, @li.on.ai, 11 buttons | rule | Spinner to check, hold to confirm, "Copied", disabled says why | §4.7, §8 |
| Recording `…787`, @arshan.adili, 10 navigations | rule | Collapsing title, floating pill, search above keyboard, etc. | §10 |
| Recording `…862`, @charles.unemployed, password screen | rule | Reward early punish late, one field and toggle, generated password | §7 |
| Recording `…894`, @charles.unemployed, 20 design tips | rule | Small CSS fixes with before/after values | §11, §4.5–4.6 |
| Recording `…899`, @charles.unemployed, 20 animation rules | rule | Durations, easing, origin, stagger, exits shorter | §9 |
| Recording `…901`, @designs_by_max, visual hierarchy | rule | One big, two medium, the rest small | §11.15 |
| Recording `…907`, @charles.unemployed, 20 design laws | rule | Laws with UI before/after | §12, as review questions |
| [@thespenceryan, "building a second brain"](https://www.instagram.com/thespenceryan/reel/DgYVu3gRPA1/) | off-topic | A shared memory server for several AI agents over a private network | set aside: not UI work |
| [@yournishaant, GitHub repos ep. 7](https://www.instagram.com/yournishaant/reel/DgPq8-PApUM/) | off-topic | A CLAUDE.md of four coding behaviours (think first, keep it simple, touch only what is needed, test to the goal) | set aside: general coding, and these skills already say "do not change what was not asked" |

None was a look reel, so no mock-ups were made. That is the main lesson for `reference-to-mockups`: sort references before reading them as effects (its new step 0).

## Decisions where a reel disagreed with the skill

| Reel said | Skill already said | Decision |
|---|---|---|
| Bouncy switch, liquid glass button (11 buttons) | No overshoot on everyday UI; glass only as a signature exception (§14.0) | Kept the skill. The animation reel agreed ("no bounce on everyday UI"). |
| Tint greys blue | Three colours plus derived tints | Tint neutrals toward the palette's own main hue, never a new blue. |
| One hue per colour, in HSL | OKLCH everywhere | Same idea, constant hue in OKLCH. |
| Text on a yellow alert in dark amber, not black | Alert body text in `--ink` | Kept `--ink` for body text; a filled state banner may use the darkened state hue for its title, checked at 4.5:1. |
| Leftover lines at 6–8% | `--border` at 16% | Added a fainter divider level for lines inside a grouped surface; `--border` stays for structural edges. |
| Disabled button explains itself | Keep submit enabled until submission | Both: don't pre-disable forms; where a control must be inert, use `aria-disabled` and say why. |
| View More beats pagination | (nothing) | Adopted for browsing; kept pagination for tables and anything that needs a link to a position. |
| Make landing CTAs "way bigger than normal" (20 → 34 px) | Type from the scale | Not adopted: a taste claim with no reason given; the type scale decides. |
| 50 ms is unnoticeable ("studies show") | (nothing) | Adopted as the number, marked unverified. |

## Noise

Several reels end with "comment X and I'll send you the skill". One is a paid Claude Code UX plugin. These were noted and ignored; no claim from them was used.
