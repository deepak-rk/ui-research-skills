---
name: reference-to-mockups
description: Turns reference material the user likes (design reels, screen recordings, screenshots, another site) into UI ideas for their own product and working HTML mock-ups, then packs the brief, the inputs, a product brief with screenshots and the result into one folder so another model can be given the same task and compared. Use when the user shares videos or images and says "create ideas from this", "give me mock-up samples", "experiment with this look", or wants to compare models on a UI task. Also use when given reel or video links or a folder of saved recordings to learn from: it downloads them, transcribes the narration, and sorts look reels (mock-ups) from rule reels (go into the UI guideline) and off-topic ones.
---

# Reference to mock-ups

The user has seen something they like, usually a short design reel, and wants to know what it could mean for their product. The output is not a copy of the reference. It is a small set of ideas, each one a picture from the reference given a real job on a named page of their product, shown as mock-ups that work when clicked, and packed so the same task can be handed to another model.

Work through the steps in order. Steps 3 and 4 are where the value is; do not rush to step 6.

## 0. Get the files and sort them

- **Links:** `python -I scripts/fetch-reels.py <out-dir> <url> ...` downloads each video with its post caption and prints account, length and caption. Private or login-only posts fail; ask the user to save those and give the path. A folder of saved recordings may repeat a linked reel (on 2026-12-13 one recording was the same hover-menu reel as a link): match by caption and read it once.
- **Keep them out of the repository.** Download into the scratchpad or a git-ignored `inputs/`. They are other people's work.
- **Sort every reference before reading closely.** References come in three kinds, and each goes somewhere different:

| Kind | Looks like | Goes to |
|---|---|---|
| **Look reel** | a mood, an effect, a picture (a sun crossing a window, beads forming a phone) | this skill: inventory, jobs, mock-ups |
| **Rule reel** | "10 tips", "stop adding borders", before/after pairs, numbers in captions | the rules the product follows: for these skills, `world-class-ui/references/interaction-patterns.md`; in another project, its UI guideline. Check each rule against what is already there and adapt or reject it, do not stack a contradiction |
| **Off-topic** | agent memory servers, coding guidelines, tool promotions | one line each in the report, with why it was set aside |

Most practitioner reels are rule reels. Of 17 references on 2026-12-13, 13 were rule reels, 2 were off-topic and none was a look reel; building mock-ups from them would have been the wrong job.

Many reels end with "comment X and I'll send you the skill". Those are lead-generation offers, often for paid plugins. Record them as such; do not chase them or copy their claims.

## 1. See the reference properly

You cannot play video. Pull still frames and read those.

- Run `scripts/extract-frames.sh <video> <out-dir>`. It makes contact sheets (several frames per image) and prints the length and streams. It finds ffmpeg, or installs a private copy into a temp folder if there is none.
- Start with one frame per second for a clip under 20 s, one per 1.5 s for longer. A list-style reel ("10 effects") shows each item for about two seconds, so that gives one or two frames per item.
- Read every sheet. Captions on screen name the effects; use those names.
- If the way something moves matters (how beads travel, how a lens shifts), pull denser frames for that span: 4 to 6 per second over 2 or 3 seconds.

- **Hear the narration.** Run `python -I scripts/transcribe.py <out-dir> <video> ...` (local Whisper, nothing leaves the machine). Design reels caption their narration word by word, so frames at one per second keep fragments; the transcript has the whole argument and the reasons ("a hard swap looks like a glitch, a blur looks like a morph"). It prints the language it heard: check that line, since a mixed-language reel can come out garbled; say so rather than quote it.
- **Many references: fan out.** With more than about five videos, give groups of about 40 sheets to parallel agents on a cheaper model, with the transcript path and the post caption, and ask for every rule with its numbers, the bad-versus-good pair, trade-offs, and what could not be read. Read their reports, not the sheets. Spot-check one sheet yourself so you know what the reels look like. On 2026-12-13, 17 videos (162 sheets) were read this way in under three minutes, after the owner asked for it to go faster.

Say plainly what you did not get. You saw stills, not motion; the transcript is a machine's hearing of the sound, not the sound itself; music and sound effects are not in it. Tell the user this in the first report, in one or two sentences, so they can fill in anything missed.

## 2. List what is there

Write a plain inventory before having ideas: each effect or part, what it is made of, what changes over time, and what the change is tied to (scroll, hover, time, data). A landing page reel might give: a round window with the sun crossing it, a glass panel whose number cycles, a line of light running through four steps. Account for every item the reference names, so the user can see nothing was skipped.

## 3. Learn the product before inventing

An idea only helps if it lands on a page that exists and uses the product's own words. Find out:

- What the product is and who looks at it, in two sentences.
- Its pages, and the question each page answers.
- Its things and their states, in the exact words the UI uses. Never rename a state.
- The current visual direction: colours, font, tokens file, any binding guideline.
- Every look and theme the product ships. Check the app itself for a look or theme switcher; do not assume the owner's favourite is the only one. If there are two looks, each idea is thought through in both, and the screenshots cover both.
- What the owner has already chosen or rejected. Look in the project's memory, `DESIGN.md`, `docs/ui/`, earlier studies. A rejected size or style must not come back.
- The real limits: smallest and largest data, long names, things that go silent, accessibility rules.

If the product is running locally, take screenshots of it now with `scripts/shots.cjs`; you will need them in step 8 anyway.

## 4. Give each effect a job

For each item in the inventory ask: on which page would this sit, what question would it answer faster than what is there now, and which data drives it? An idea is one sentence of each. Examples from the first use of this skill, for a device-lab product:

| Seen | Job |
|---|---|
| Round window, sun crossing | Home. The window is the lab's sky: real hour, one star per device, rim is a 24-hour clock with today's runs. Horizon reddens when something needs a person. |
| Bead swarm forming shapes | Run page. One bead per test; finished tests build a phone; the same beads regroup by feature or by result. |
| Pendant with a ring of photos | Builds page. Build in the middle, devices that have it on the inner ring, the rest outside. |
| Lens racking focus | Live device wall. One stream sharp, the lens goes to the device that needs a look. |

Effects that do not earn a job are still worth one line each. Keep them as "in words only", ranked, with the honest reason they rank low ("pleasant, but one button already does this").

Each idea also needs its weak point written down: where it stops working (how many items), what it costs (blur on live video), what must never be lost (a device hidden by a pretty sky).

## 5. Decide what to draw

If the user asked for mock-ups, draw the three to five strongest and leave the rest in words. If they asked only for ideas, pitch in words first, one picture per idea, and let them pick before building. Either way, lead each idea with its single picture and its job.

Keep the product's established sizes. If a home picture has an agreed size, the mock-up uses it. Do not enlarge a hero because the reference had a big one.

## 6. Build the mock-ups

One self-contained HTML file that opens from disk with no server.

- **One tab per idea**, routed on the hash (`#portal`), plus a last tab "In words only".
- **Each tab:** the picture, a short readout beside it, controls that change it, and a three-part note under it: what was seen in the reference, the job in the product, what to watch.
- **It must respond.** A mock-up that only plays an animation proves nothing. Give each idea two or three controls that exercise its job: scrub the time, switch the grouping, select an item, trigger the "something is wrong" state.
- **Complete at rest.** The first frame shows a realistic working state without any interaction. Animation starts from a visible state.
- **The product's words and tokens.** Use its real page names, states and stage names; take colours and font from its tokens. Mark all data as invented.
- **Canvas for particles and skies, DOM for things people click.** Keep hit targets real buttons with labels.
- **Reduced motion:** when the setting is on, draw the settled frame and stop loops.
- **Phone width:** stack to one column; nothing scrolls sideways.
- **Do not reproduce the reference.** No brand names, artwork, photos or copy from it. Take the mechanism, draw it fresh.

## 7. Check once, then say what was not checked

- Parse the script (`node -e "new Function(src)"`) so a typo does not ship a blank page.
- Take one screenshot per tab with headless Chrome or `scripts/shots.cjs` and look at each.
- Fix what is visibly wrong, once. Do not loop.
- In the report, list what was not checked (phone width, controls by hand, light theme, reduced motion). "Renders in Chrome at 1100 wide" is a different claim from "works".

## 8. Pack it for comparison

Put everything in one dated folder, laid out so another model's result sits beside this one. Templates are in `templates/`.

```
<date>-<topic>/
  README.md            the brief: the user's request word for word, inputs, background given, comparison questions
  .gitignore           inputs/ and any screenshot showing real names
  inputs/              the reference files, renamed to say what they show, plus frames/ for models without video
  product/
    PRODUCT.md         what the product is, pages, states in its own words, how it looks now, limits
    live-app/          screenshots of the real app today
    study-mock/        screenshots of the latest mock on invented data, if the real app is nearly empty
  <model-name>/
    <mock-ups>.html
    IDEAS.md           every idea in words, drawn and not drawn, plus what was and was not checked
    screenshots/       one per mock-up
```

Rules for the pack:

- The brief quotes the user exactly. A paraphrase gives the next model a different task.
- Write down the background this model had that is not in the brief, so the comparison is fair.
- Reference files are other people's work. Keep them out of git.
- Screenshots of a running app can show machine names, user names or customer data. Look at them before they go anywhere shared, and ignore them in git if they do.
- End the brief with questions to judge any result by: does each idea have a job on a named page; does it use what the reference showed or only its look; do the controls work at desktop and phone width; does it respect the product's size and colour rules; what would it cost on real data and where does it break.

## 9. Report

Short. A table with one row per idea: name, what it came from, its job, what to try. Then what is in words only, what was and was not checked, where the files are, and one question: which ideas to take further. If "implement" comes up, that means the real app on real data; the mock-up folder is only the spec.

## What went wrong before

- **Sound and motion.** Frames were read, not the video. The user had to ask whether both clips were really used. Say the limit up front. Since 2026-12-13 the narration is transcribed (step 1).
- **Rule reels treated as look reels.** A set of tip reels is not mock-up material. Sort first (step 0) and send rules to the guideline they belong in.
- **Tooling traps on Windows.** `python -I` ignores `PYTHONPATH`; captions with emoji crash a cp1252 console; a newer PyAV broke faster-whisper's own decoder. The scripts handle all three; reuse them rather than improvising.
- **A bigger hero.** A home picture was once enlarged on the model's own judgement and rejected. Agreed sizes hold.
- **Study versus product.** "Implement" once got built inside the study folder. The user meant the real app.
- **Only one look covered.** The product had two looks in the real app. Ideas, mock-ups and screenshots covered the favourite one only, and the owner had to point it out. Say per idea how it reads in each look, even if only one is drawn.
- **A real machine name in a screenshot.** Pictures of the running app showed the host's name. They were kept out of git; look before sharing.
