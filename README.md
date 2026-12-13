# UI research skills

Four skills for Claude Code that cover UI research and design work, taken out of the Mobile Hub project so they can be used in any project. Each one can be called by name.

| Skill | Call it with | Use it when | Added |
|---|---|---|---|
| **reference-to-mockups** | `/reference-to-mockups` | You have reels, recordings or screenshots you like and want ideas for your own product, working mock-ups, and a folder another model can be tested against | 2026-12-12 (newest) |
| **ui-screen-research** | `/ui-screen-research` | You want screens reviewed or compared against a reference, component by component | 2026-12-12, method from 2026-12-03 |
| **ui-direction-study** | `/ui-direction-study` | You want to explore what a whole product's UI could become, as versioned, switchable ideas | 2026-12-12, method from v01 to v07 |
| **world-class-ui** | `/world-class-ui` | You are building, restyling or reviewing any interface: three colours and one font, tokens, states, contrast, screenshot critique, and interaction patterns (tables, dialogs, menus, motion timing) | earlier; interaction patterns 2026-12-13 |

`reference-to-mockups` combines the two pieces of work done on 2026-12-12: turning two design reels into ideas and mock-ups, and packing the result for comparison with another model.

The first three were written from how the work was done in Mobile Hub. `world-class-ui` already existed there as a skill file; it was copied as it was, and on 2026-12-13 gained `references/interaction-patterns.md` from 13 practitioner reels (see `docs/knowledge/reel-lessons-2026-12-13.md`).

## Install

**Copy into your personal skills folder** (available in every project):

```bash
bash scripts/install.sh          # Git Bash, macOS, Linux
```
```powershell
pwsh scripts/install.ps1         # PowerShell
```

Both copy `skills/*` into `~/.claude/skills/`. Run again after pulling to update. Start a new Claude Code session to pick them up.

**Or as a plugin** (not yet tried end to end):

```
/plugin marketplace add deepak-rk/ui-research-skills
/plugin install ui-research@ui-research-skills
```

Installed this way the skills are called as `/ui-research:reference-to-mockups` and so on.

**Or for one project only:** copy a skill's folder into that project's `.claude/skills/`.

## What is in here

```
skills/                       the four skills, each a folder with SKILL.md
  reference-to-mockups/         scripts/ (reel download, transcription, frame extraction, screenshots) and templates/
  ui-screen-research/
  ui-direction-study/
  world-class-ui/               references/interaction-patterns.md
docs/
  CHANGELOG.md                what was added when, newest first
  knowledge/                  owner preferences, lessons from reels, and what was learned in Mobile Hub
  examples/                   finished work the skills point to
    motion-sketches-2026-12-12/   the first reference-to-mockups run: mock-ups, ideas, brief, product brief
    ui-study-v07/                 the last version of the direction study, complete, opens from disk
scripts/                      install.sh, install.ps1
.claude-plugin/               plugin and marketplace manifests
```

## Notes

- Every name and number in the examples is invented.
- The reels and reference screenshots that the work drew on are not in this repository. They are other people's work.
- `docs/knowledge/mobile-hub/` holds copies of Mobile Hub documents as they were on 2026-12-12. Links inside them point at that repository and will not resolve here.
- This repository is public. Before it was made public it was scanned for email addresses, machine names, internal addresses and secrets; none were found. The reference product that some notes mention is never named.
- `world-class-ui` draws on published practitioner guides, credited at the end of that skill.
