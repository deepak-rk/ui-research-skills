# UI research skills — project guide

Reusable Claude Code skills for UI research and design work. `README.md` says what each skill is and how to install it.

## Layout rules

- Only `CLAUDE.md` and `README.md` at the root. Every other document goes under `docs/`.
- One folder per skill under `skills/`, named exactly as the skill's `name`. The entry file is `SKILL.md` with `name` and `description` in its front matter.
- A skill's helper scripts go in its own `scripts/`, templates in its own `templates/`.
- Finished work that a skill points to goes in `docs/examples/`. Background and lessons go in `docs/knowledge/`.

## Changing a skill

- The `description` decides when a skill is picked up. Say what it does and the words a user would use to ask for it.
- Write for a model that has none of this project's history. Explain why a rule exists, with the event behind it where there is one.
- When a session teaches something new (a correction from the owner, a mistake, a better step), add it to the skill and add a row to `docs/knowledge/owner-preferences.md` if it is a preference.
- Add a line to `docs/CHANGELOG.md`, newest first.
- After changing a skill here, run `scripts/install.sh` (or `.ps1`) so the installed copy in `~/.claude/skills/` matches.

## What must not be committed

- Reference videos, reels or screenshots of other people's products.
- Screenshots of a running app that show machine names, user names or customer data.
- Secrets of any kind.
