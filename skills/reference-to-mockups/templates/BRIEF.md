# <Topic> · <date>

<One sentence: what this experiment is.> This folder holds the brief, the inputs and one folder per model, so the results can be compared side by side.

**Status:** study only. Nothing here is in the product. Every name and number in the mock-ups is invented.

## The brief

The owner's request, word for word, with <what was attached>:

> <exact words>

## Inputs

| File | What it shows |
|---|---|
| `inputs/<name>` (<length>) | <one sentence> |
| `inputs/frames/*.jpg` | Contact sheets of still frames, for a model that cannot play video. |

`inputs/` is ignored by git: the references are other people's work.

## The existing product

Read [`product/PRODUCT.md`](./product/PRODUCT.md) first. Beside it: `product/live-app/` (the real app today) and `product/study-mock/` (the latest mock on invented data).

## What each model was told beyond the brief

- <background the first model had that is not in the brief>
- <owner decisions and rejections that apply>

## Results

| Model | Folder | Open |
|---|---|---|
| <model> | [`<model>/`](./<model>/) | [`<file>.html`](./<model>/<file>.html), notes in [`IDEAS.md`](./<model>/IDEAS.md) |

Each model folder holds the mock-up page or pages (open from disk, no server), `IDEAS.md`, and `screenshots/` with one picture per mock-up.

## Comparing

1. Does each idea have a real job, on a named page?
2. Does it use what the reference showed, or only borrow the look?
3. Does the mock-up work (controls respond, nothing overlaps) at desktop and phone width?
4. Does it respect the product's size and colour rules?
5. What would it cost to build on real data, and where does it break?
