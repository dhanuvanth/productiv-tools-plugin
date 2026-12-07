# productiv-tools plugin

ProductivV's AI-dev-tooling setup, packaged as an installable Claude Code plugin.

## What it does

- Ships the `productiv-setup` skill (see `skills/productiv-setup/SKILL.md`) —
  a wizard that detects a project's stack, asks only the questions a scan
  can't answer, and scaffolds the team prompt library, model routing,
  PR/design checklists, and CI automations into it.
- Ships a `SessionStart` hook (`hooks/hooks.json` +
  `scripts/check-setup-status.sh`) that checks any project it's used in for
  a `<!-- productiv-setup: installed -->` marker in `CLAUDE.md`. If missing,
  Claude is told to offer running the wizard — it always asks first, never
  runs setup unprompted.

## Publishing this for the team

Right now this folder lives inside ArchEval as the staging copy (same
pattern as `team-prompts/install.sh` in the earlier step-by-step build).
To make it real for the team:

1. Move this `productiv-plugin/` folder out into its own git repo
   (e.g. `productiv-tools-plugin`), push it.
2. Each team member runs, once:
   ```
   /plugin marketplace add <git-url-of-that-repo>
   /plugin install productiv-tools
   ```
3. From then on, opening any project with Claude Code active runs the
   `SessionStart` hook automatically. If that project hasn't been set up
   yet, Claude offers to run `/productiv-setup` — no manual install step
   per project, no one has to remember the skill exists.

## Validating changes

```
claude plugin validate ./productiv-plugin
```

Run this after editing `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`,
or `hooks/hooks.json` — a typo in either breaks the plugin silently otherwise.
