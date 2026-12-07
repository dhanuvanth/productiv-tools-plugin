# productiv-tools — Team Guide

ProductivV's standard AI-dev-tooling setup, as a Claude Code plugin. Installs
once per project, then quietly checks every project you open and offers to
set itself up if it isn't already.

## Install (one time per project)

In Claude Code, in the project you want it active in, run:

```
/plugin marketplace add dhanuvanth/productiv-tools-plugin
/plugin install productiv-tools
```

Check it installed:

```
/plugin list
```

## What happens after install

Every time you open that project with Claude Code, a `SessionStart` hook
checks `CLAUDE.md` for a marker line. Two outcomes:

- **Marker missing** (project never set up) — Claude tells you, early in the
  session, that it can run setup here, and asks before doing anything.
- **Marker present** (already set up) — hook stays silent, nothing happens.

Nothing runs automatically without you saying yes first.

## Running setup

Say yes when Claude offers, or run it yourself any time:

```
/productiv-setup
```

Claude will:

1. **Detect** your stack, lint/test commands, existing AI SDK, git remote,
   existing `CLAUDE.md`/Copilot files, existing DB client — on its own, no
   questions asked for anything it can read from the repo.
2. **Ask** only what it can't detect: what counts as "routine" work in this
   project, which team prompts to install, which CI automations to turn on,
   and which secrets you'll need to add afterward (e.g. `GEMINI_API_KEY` in
   GitHub repo settings — that part is on you, Claude can't add secrets).
3. **Generate** the chosen pieces: `CLAUDE.md`/Copilot instructions, team
   prompt library + slash commands, a cheap-model-routing config for routine
   edits, PR/design checklists, CI workflows for defect analysis and
   requirement translation, and AI usage/cost logging.
4. **Report** back: what was created, what was skipped (and why), and what
   you still need to do manually (mainly: adding secrets in GitHub).

## Re-running / updating

Setup is safe to re-run — it only appends missing sections and never
overwrites an existing one with the same heading. If you decline pieces the
first time, run `/productiv-setup` again later to add them.

## Troubleshooting

- **Plugin not offering setup on a known-unconfigured project** — check
  `CLAUDE.md` doesn't already contain `<!-- productiv-setup: installed -->`
  from a manual edit; that's the only thing the hook checks.
- **`/plugin install` fails** — confirm your Claude Code version supports
  plugins (`claude --version`; plugins need a recent build) and that the
  marketplace add step succeeded first.
- **CI automations don't run** — you likely still need to add the secret(s)
  Claude named in its setup report, under your GitHub repo's
  Settings → Secrets and variables → Actions.

## Where this lives

Repo: https://github.com/dhanuvanth/productiv-tools-plugin
Source skill: `skills/productiv-setup/SKILL.md`
Hook: `hooks/hooks.json` + `scripts/check-setup-status.sh`
