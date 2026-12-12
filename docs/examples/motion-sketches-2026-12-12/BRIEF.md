# Motion sketches · 12 Dec 2026

A side experiment: take two design reels and turn what they show into UI ideas for Mobile Hub, with working mock-ups. This folder holds the brief, the inputs and one folder per model, so the results can be compared side by side.

**Status:** study only. Nothing here is in `frontend/`. Every name and number in the mock-ups is invented.

## The brief

The owner's request, word for word, with the two videos attached:

> create ideas on the basis of this and give me some mock-up samples.

## Inputs

| File | What it shows |
|---|---|
| `inputs/reel-1-round-window-landing-page.mp4` (14 s) | A landing page: a round window in a wall with the sun crossing it, a glass panel whose number changes, a line of light running through four steps. |
| `inputs/reel-2-ten-effects.mp4` (22 s) | Ten effects, named in captions: particle head, orb to brain, photo ring, bead swarm, day to night, particle logo, brain scan, focus pull, ink in water, physics chess. |
| `inputs/frames/a_*.jpg`, `b_*.jpg` | Contact sheets of still frames from reel 1 (one per second) and reel 2 (one per 1.5 s), for a model that cannot play video. |

`inputs/` is ignored by git: the reels are other people's work and do not belong in the repository.

## The existing product

Read [`product/PRODUCT.md`](./product/PRODUCT.md) first. It says what Mobile Hub is, names every page and state in the product's own words, and lists the limits an idea has to live with. Beside it:

- `product/live-app/observatory/` and `product/live-app/greenhouse/`: eleven screenshots of the real app in each of its two looks, as it runs today (ignored by git: they show a real machine name).
- `product/study-mock-v07/`: the latest design study on invented data, six screens for each look, showing the pages with a working lab.

The app has two looks, Observatory and Greenhouse. A result should cover both, or say which look each idea belongs to.

## What each model was told beyond the brief

Give the other model the same background, or note the difference when comparing:

- Everything in `product/PRODUCT.md`. The first model had this knowledge from the repository, not from that file, which was written afterwards.
- Observatory is the owner's favourite UI direction. Its home picture is a round sky chart and stays at the v04 size (about 440 px wide). A bigger one was rejected.
- Greenhouse is the second look and is also in the real app. The first model drew its mock-ups in Observatory only and was told afterwards to consider Greenhouse; its `IDEAS.md` covers Greenhouse in words.
- The study's colours and font come from `../../versions/v07/assets/tokens.css` (dark navy, polar blue, Geist).
- Ideas should have a job in the product, not only look good.

## Results

| Model | Folder | Open |
|---|---|---|
| Claude Fable 5.2 | [`claude-fable-5.2/`](./claude-fable-5.2/) | [`motion-sketches.html`](./claude-fable-5.2/motion-sketches.html), notes in [`IDEAS.md`](./claude-fable-5.2/IDEAS.md) |
| (next model) | add a folder beside it, same layout | |

Each model folder holds: the mock-up page or pages (open straight from disk, no server), `IDEAS.md` with the ideas in words, and `screenshots/` with one picture per mock-up at 1100 x 900.

## Comparing

Questions worth asking of each result:

1. Does each idea have a real job in the lab, on a named page?
2. Does it use what the reels showed, or only borrow the look?
3. Does the mock-up work (controls respond, nothing overlaps) at desktop and phone width?
4. Does it respect the Observatory size rule and the study's colours?
5. What would it cost to build on real data, and what breaks at 100 devices or 3,000 tests?
