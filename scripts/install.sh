#!/usr/bin/env bash
# Copy every skill in this repository into the personal skills folder, so it can be called in any project.
# Run again after pulling to update. An existing copy of the same skill is replaced; other skills are untouched.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
dest="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$dest"
for d in "$here"/skills/*/; do
  name="$(basename "$d")"
  rm -rf "${dest:?}/$name"
  cp -r "$d" "$dest/$name"
  echo "installed $name"
done
echo "Skills are in $dest. Start a new Claude Code session to use them."
