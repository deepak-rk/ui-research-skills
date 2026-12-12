# Ideas · Claude Fable 5.2

Made on 12 Dec 2026 from the two reels in `../inputs/`. The reels' sound was not used; the ideas come from the pictures and captions.

Mock-ups: [`motion-sketches.html`](./motion-sketches.html), one tab per idea. Pictures: `screenshots/`. Dark theme only, by choice: these are glow effects.

## Drawn (four working mock-ups)

| Idea | Taken from | Job in Mobile Hub | What you can try | What to watch |
|---|---|---|---|---|
| **Portal** | Reel 1: the round window, the glass panel, the line of light. Reel 2: day to night. | Home. The Observatory sky chart becomes a round window. The sky shows the real hour, each star is a device, the rim is a 24-hour clock carrying today's runs. The horizon turns red when something needs a person. A glass panel cycles three numbers; a strip shows the current run's six stages. | Drag the hour, "Play a day", switch to "2 need a look", hover a star. | Picture stays at the v04 size (440 px). Stars keep a dark edge so daylight never hides a device. |
| **Swarm** | Reel 2: bead swarm, particle logo, particle head. | Run page. One bead per test. Finished tests fly in and build a phone; failed ones are red. The same beads regroup by feature or by result, so a failed test can be followed between groupings. | Switch grouping, drag the progress, hover a bead. | Fine at 240 tests. At 3,000 it needs one bead per scenario or feature. |
| **Ring** | Reel 2: photo ring (the pendant). | Builds page, behind "on N devices". The build hangs in the middle; devices that have it sit on the inner ring, the rest wait outside showing the build they have. | Pick a device (the ring turns it to the top), change build, "Install here" moves the device inward. | Works to about 40 devices. Past that, group by host or fall back to the table. |
| **Focus pull** | Reel 2: focus pull. | Live device wall on the Devices page. One screen is sharp; the others blur with distance. Left alone, the lens goes to the device that needs a look. | Hover a screen, "Follow what needs a look", "All sharp". | Names stay sharp. Blurred streams should also drop to a low frame rate. |

## In words only (not drawn)

| Idea | Taken from | Pitch |
|---|---|---|
| **Dotted globe** | Brain scan, particle head | A sphere of dots; each host is a lit patch and its devices are the brighter dots. Worth it once hosts sit in more than one place. A toy for two or three hosts. |
| **Open by growing** | Orb to brain | Pick a star in the Portal and it grows into the device's page. Going back shrinks it to where it was. |
| **Ink trail** | Ink in water | Each test draws a line of its last 30 results. A steady test stays straight; a flaky one wanders. |
| **Drop to install** | Physics chess | Drag a build onto a device. Pleasant, but the Ring does it with one button, so it ranks last. |

## The same ideas in Greenhouse (words only, not drawn)

The mock-ups are drawn in the Observatory look only. The app also has Greenhouse (a glasshouse seen from above, one bench per host, one plant per device, leaf green, a serif font). This is how each idea would read there.

| Idea | In Greenhouse | Fit |
|---|---|---|
| **Portal** | No round window. The glasshouse itself takes the daylight: morning light through the glass, a low sun at dusk, lamps at night, with the shadow of the roof bars moving across the benches as the hours pass. Today's runs sit on a sundial strip along the roof ridge. A host in trouble already reads "too warm"; the light over that bench turns red. | Good. Day to night suits a glasshouse better than any other part of the reels. |
| **Swarm** | Seeds, not beads. Each test is a seed that drifts in and settles into its cell of the seed tray, then comes up (passed) or withers (failed). Regrouping gives a tray per feature, or three trays: came up, withered, not sown. | Very good. The app's Greenhouse run shape is already seed trays, so this adds motion to something that exists. |
| **Ring** | A round bed. The build is the parent plant in the middle; devices that have it are cuttings on the inner row, the rest are older plants on the outer row labelled with the build they carry. "Install here" plants a cutting. | Fair. A ring is less natural in a glasshouse of straight benches; a two-row bench may read better than a circle. |
| **Focus pull** | Unchanged. It acts on live video, which looks the same in both looks. The device the lens goes to is the wilted one. | Same as Observatory. |

## Checked and not checked

- Checked: the script parses; each of the four mock-ups renders in headless Chrome at 1100 x 900 (see `screenshots/`).
- Not checked: phone width, the controls by hand, light theme (not drawn), reduced-motion mode.
- Not drawn: the Greenhouse versions above.

Also published as a private page: https://claude.ai/artifact/MG6NgKKQGw2cHc5G72HL2V
