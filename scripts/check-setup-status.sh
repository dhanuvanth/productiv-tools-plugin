#!/usr/bin/env bash
# SessionStart hook: checks whether this project has already run the
# productiv-setup wizard. If not, tells Claude to offer running it — it
# never runs the wizard itself; the wizard does its own detection + asking.
set -euo pipefail

MARKER="<!-- productiv-setup: installed -->"
CLAUDE_MD="${CLAUDE_PROJECT_DIR:-.}/CLAUDE.md"

if [ -f "$CLAUDE_MD" ] && grep -qF "$MARKER" "$CLAUDE_MD"; then
  exit 0
fi

cat <<'JSON'
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "This project has not run the productiv-setup wizard (no marker found in CLAUDE.md). Early in this session, before unrelated work, tell the user in one line that the productiv-tools plugin can set up the team's standard AI-dev tooling here, and ask if they want to run it now. If yes, invoke the productiv-setup skill and follow it exactly (it detects the stack itself and only asks what it can't detect). Do not run it without asking first."
  }
}
JSON
