# The product as it is today · Mobile Hub

Background for any model taking the brief in `../README.md`. Captured 12 Dec 2026 from the running app and the repository. Read this before proposing ideas, so an idea lands on a page that exists and uses the words the product uses.

## What it is

Mobile Hub is an open-source device lab for mobile testing. A team shares a pool of phones, tablets, emulators and simulators. People find a free device, watch and control it live in the browser, install a build on it, run an automated test suite on it, and read the result. It is self-hosted and config-driven: each organisation switches features on or off.

| Part | What it does |
|---|---|
| Hub (backend) | Fastify + MongoDB. Holds devices, hosts, builds, runs, schedules, activity. |
| Agent | Runs on each host machine. Reports the devices plugged into it, runs Appium, streams screens, installs builds. |
| Frontend | React + Vite. The UI these ideas are for. `frontend/` in this repository. |

## The things on screen, in the product's own words

| Thing | Meaning | States shown to people |
|---|---|---|
| **Host** | A machine with devices attached, running an agent | Online, Stale (stopped reporting), Draining |
| **Device** | A phone, tablet, emulator or simulator. Android or iOS. Has a holder when someone is using it. | Idle, Smoke (being checked), In use, Offline, Unreachable |
| **Build** | An app file (APK / IPA) fetched from a build source, then installed on devices | Downloading, Validating, Ready, Corrupt, Purged |
| **Run** | One test suite on one device | Queued, Preparing, Running, Passed, Failed, Cancelled |
| **Run stages** | The six steps of a run, in order | pull (code), cache, install (app), preflight, tests, collect (results) |
| **Scenario** | One test inside a run | Passed, Failed, Not run |
| **Schedule** | A run that fires every N minutes or weekly at set times | Clear, Tail risk, Clash (two schedules wanting one device) |
| **Install** | Putting a build on a device | Copying to device, Installing, Granting permissions, Done, Done with warning, Error |

The full status list and its colours are in `frontend/src/lib/status.ts`. Do not rename a state: an idea may change how a state is drawn, not what it is called.

## Pages (left navigation)

| Group | Page | Route | What it is for |
|---|---|---|---|
| Watch | Observatory (home) | `/` | "Can I run something now, is anything wrong, what needs a device soon?" A round picture of the lab, one big number, Needs attention, Running now, Next fires, the week ahead. |
| Watch | Live runs | `/execution/live` | Runs in progress |
| Watch | History | `/execution/history` | Finished runs |
| Lab | Devices | `/devices` | Every device with who holds it. Cards or table. Also `/devices/multi-view` (several live screens), `/devices/health`, `/devices/:udid` (one device, live). |
| Lab | Hosts | `/hosts` | Host machines, their load, agent version |
| Lab | Builds | `/builds`, `/builds/:buildId` | Build catalogue, versions, "on N devices", install |
| Plan | New run | `/execution/new` | Pick suite, build and device, start |
| Plan | Saved runs | `/execution/saved` | Reusable run set-ups |
| Plan | Schedules | `/schedules` | Timed runs and a planner that checks clashes |
| Understand | Analytics | `/analytics` | Pass rates and trends |
| Understand | Status board | `/execution/board` | Latest result per scenario |
| Understand | Activity | `/activity` | Who did what |
| | Run detail | `/execution/:runId` | One run: stages, scenarios, log, evidence |

## How it looks now

The app has **two looks**, switched with the "Look" control in the top bar. Both are built in the real app. Pages, states and words are the same in both; a look changes three pictures (the home picture, the sign for a schedule's state, the shape a run is drawn in) plus its colours and font. An idea should work in both looks, or say which one it belongs to.

| | Observatory | Greenhouse |
|---|---|---|
| Subject | You observe a lab like a night sky | You tend a lab like a glasshouse |
| Colours | Night-sky navy, starlight white, polar blue | Glass-at-dusk green-black, lime-wash white, leaf green |
| Font | Geist (plain sans) | Fraunces (soft serif) |
| Home picture | A round chart: one ring per host, one mark per device, the free count in the middle. About 440 px wide and must stay that size: a larger one was tried and rejected. | The glasshouse seen from above: one bench per host, one plant per device. Fills its panel, up to about 760 px. |
| A device | A dot on a ring; an arc grows as its run goes | A flower: opens as its run goes, wilted when offline, striped pot during a smoke check |
| A host in trouble | Its ring is dashed and labelled (for example "disk 99%") | Its bench has a dashed red edge and says "too warm" |
| Schedule sign (Clear / Tail risk / Clash) | Two circles: apart, touching, overlapping | Seedlings: one alone, two leaning together, two crossed |
| Shape of a run | Stars, one per scenario | Seed trays, a seedling per scenario: came up, withered, not sown |
| Home page name | "Observatory" | "Greenhouse" |

Both have a light and a dark theme. Observatory is the owner's favourite; Greenhouse is the second look and is kept.
- **Layout:** left navigation, breadcrumb, content up to about 1440 px wide. Tables fill the width; forms and text keep natural widths.
- **Rules that bind the real app:** `docs/ui/guidelines.md`. Tokens in code: `frontend/src/styles/tokens.css`.
- **Rules the design study follows:** `docs/ui-research-package/versions/v07/DESIGN.md` (three colours and one font per idea, status is a sign and a word, every picture has a twin in words, five states per home page).

## Pictures

| Folder | What | Use it for |
|---|---|---|
| [`live-app/observatory/`](./live-app/observatory/) | The real app in the Observatory look, 1440 x 900, dark, 12 Dec 2026. Eleven pages. | What exists. The lab behind it is tiny (1 host, 1 device), so most pages are nearly empty. |
| [`live-app/greenhouse/`](./live-app/greenhouse/) | The same eleven pages in the Greenhouse look. | The second look as it is built. |
| [`study-mock-v07/`](./study-mock-v07/) | The latest design study on invented data (3 hosts, 12 devices). Six screens each for `observatory-*` and `greenhouse-*`. | What the pages look like with a working lab. Not all of it is built in the app. |

`live-app/` is ignored by git because it shows a real machine name.

To see more of the mock, open `docs/ui-research-package/versions/v07/full-app.html` (Observatory) or `greenhouse.html` from disk. Its top bar switches idea, state (one host stale, first run, loading, hub not answering) and theme.

## Limits an idea has to live with

- A lab can be 1 host with 2 devices or 8 hosts with 64. A picture must work at both ends and say in numbers where it stops working.
- Device names are long model names, several alike ("Galaxy S24", "Galaxy S24 Ultra").
- A host can go silent. What it last reported must look "last known", not current.
- Status is never colour alone. Every picture needs the same facts in words for a screen reader.
- Text reflows at 200% zoom on a 320 px screen. Motion respects the reduced-motion setting.
- Up to a dozen live video streams can be on one page.
