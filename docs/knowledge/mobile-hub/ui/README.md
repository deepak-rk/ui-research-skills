# UI

Everything about how Mobile Hub looks, in one place. Start here.

```
docs/ui/
  README.md                     you are here
  guidelines.md                 THE SOURCE OF TRUTH for visual decisions
  direction-plan.md             the proposed next direction ("Bench"), not yet adopted
  mockups/
    README.md                   index of the mockups, and the rationale behind them
    app-bench.html              the current proposal — 12 screens, light + dark
    ten-visual-samples.html     ten full-app visual directions
    twenty-art-direction-gallery.html  twenty identities on the same device-inventory task
    ten-component-blends.html   new component-level study — ten structural blends
    explorations/               the six candidate directions that produced it
    earlier/                    pre-direction work, still useful as reference
  reference/
    world-class-ui-skill.md     the external design skill the plan cites by section
  research-notes.md             review, evidence, and rationale for ten visual samples
```

## Which file do I want?

| If you are…                                                                             | Read                                                               |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| About to touch anything visual in `frontend/`                                           | **`guidelines.md`** — it is the source of truth, and it is binding |
| Deciding what the UI should become next                                                 | `direction-plan.md`, then open `mockups/app-bench.html`            |
| Looking for why a direction was chosen or rejected                                      | `mockups/README.md`, then `mockups/explorations/`                  |
| Chasing a `§` citation in the plan (e.g. "§6.2 deny-list", "§14.0 signature exception") | `reference/world-class-ui-skill.md`                                |
| Wondering what a screen must contain, in plain text                                     | `mockups/earlier/screens.md`                                       |
| Comparing ten visual samples                                                            | `mockups/ten-visual-samples.html`, then `research-notes.md`        |

The ten samples are exploratory only. Each applies a visual direction across the shared app shell and representative screens; they do not change implementation requirements.
[`twenty-art-direction-gallery.html`](./mockups/twenty-art-direction-gallery.html) extends that comparison to twenty distinct art directions on one device-inventory task, with ten new proposals grouped after the first ten. It does not replace the other studies.
[`ten-component-blends.html`](./mockups/ten-component-blends.html) is a separate follow-up artifact. It does not replace the original ten visual samples.
The [versioned full-app UI research package](../ui-research-package/README.md) preserves the earlier gallery as v01, adds the 20-direction × 12-view v02 study, the Observatory component blends in v03, the three full-app concepts in v04, and the focused Observatory v05 iteration. v05 keeps one shell, adds Orbit and Day home routes, and records its research, coverage, checks, and 24-route registry. The package is exploratory and does not replace any existing mockup or change the binding guidelines.

## Status, as of 2026-12-03

- **`guidelines.md` is in force.** Nothing in `direction-plan.md` or `mockups/` is binding until it is folded into that file.
- **`direction-plan.md` is proposed, not adopted.** It describes "Bench" — Terminal's ground, Instrument's content layer, Console's device card, a card ⇄ table toggle, and a five-item nav matching the reference app's own top bar.
- **One decision is open** and is settled by a test rather than an opinion: amber `#ffb000` as accent sits close to `--smoke #e3b341`, a load-bearing device status. See `direction-plan.md` §5.
- **Ten visual samples and research notes were added on 2026-12-03.** They are exploratory and do not change the binding direction.

## Open the mockups

Every `.html` here is self-contained — no server, no build step. Open it in a browser directly, or use the published copies:

| Mockup                            | Link                                                                                                           |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Ten visual samples                | [`mockups/ten-visual-samples.html`](./mockups/ten-visual-samples.html) · [research notes](./research-notes.md) |
| Twenty art directions             | [`mockups/twenty-art-direction-gallery.html`](./mockups/twenty-art-direction-gallery.html)                     |
| Ten component blends              | [`mockups/ten-component-blends.html`](./mockups/ten-component-blends.html)                                     |
| Versioned full-app research package | [`ui-research-package/README.md`](../ui-research-package/README.md)                                             |
| v03 Observatory blend prototype   | [`ui-research-package/versions/v03/full-app.html`](../ui-research-package/versions/v03/full-app.html) · [research index](../ui-research-package/versions/v03/README.md) |
| v04 full-app comparison           | [`ui-research-package/versions/v04/full-app.html`](../ui-research-package/versions/v04/full-app.html) · [research index](../ui-research-package/versions/v04/README.md) |
| v05 Observatory prototype         | [`ui-research-package/versions/v05/full-app.html`](../ui-research-package/versions/v05/full-app.html) · [research index](../ui-research-package/versions/v05/README.md) |
| Bench (the proposal)              | https://claude.ai/artifact/9Qg8N7uWaPv2ktbdrq7JWk                                                              |
| Terminal                          | https://claude.ai/artifact/6ShBKbsQDtha9F8QwuXeAw                                                              |
| Instrument                        | https://claude.ai/artifact/VHi6eQTx7pJwEfaJQdweKL                                                              |
| Blueprint                         | https://claude.ai/artifact/F4Bqz4LsE1igb2ZTzTJg2d                                                              |
| Broadsheet                        | https://claude.ai/artifact/8nhdVJHxt9v95gXQJ2imfp                                                              |
| Console                           | https://claude.ai/artifact/GUhmcqJbAZjC6UzDZWBmzZ                                                              |
| Direction studies (10 identities) | https://claude.ai/artifact/X57KWFRz5sQysY3dj2ePLB                                                              |

Those links are private to the repo owner's account; the files in this folder are the durable copies.

## Related, outside this folder

- `docs/reconciliation-plan-2026-11.md` §10 — what the reference app's own screens showed, which several mockups draw from.
- `docs/accountability-2026-11.html` page 7 — the same findings as filterable rows.
- `frontend/src/styles/tokens.css` — where `guidelines.md` becomes code.
- `frontend/src/lib/status.ts` — the status vocabulary every direction has to design around.

## Data handling

Reference screenshots are treated as confidential source material. They inform only broad interaction patterns; no organization, product, user, host, repository, URL/IP, branch, run/build identifier, or observed metric is carried into the mockups. All examples use synthetic data and neutral aliases. The screenshots are not embedded or redistributed.
