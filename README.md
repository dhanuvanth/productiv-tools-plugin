# productiv-tools plugin

ProductivV's AI-dev-tooling setup, packaged as an installable Claude Code
plugin. Scaffolds eight things into a project, detecting what it can and
asking only what it can't. See `TEAM_GUIDE.md` for the full install guide,
walkthrough of every question the wizard asks, and troubleshooting.

## What's inside, in detail

1. **Team prompt library** — reusable dev-task prompts (write unit tests,
   security review, translate a requirement to spec, write a PR description),
   installed as both plain `.md` files in `team-prompts/` and as Claude Code
   slash commands (`.claude/commands/*.md`) — so a dev runs `/security-review`
   instead of writing that prompt from scratch each time.
2. **Auto-loaded team instructions** — writes/appends `CLAUDE.md` (Claude Code)
   and `.github/copilot-instructions.md` (GitHub Copilot), so every session of
   either tool starts already knowing the stack, model-routing rule, lint/test
   commands, and where the team prompts live. Never overwrites an existing
   section with the same heading — only appends what's missing.
3. **Cheap-model routing for routine work** — a `.claude/agents/quick-task.md`
   agent (runs on a lower-cost model) for mechanical edits, plus a
   project-level `modelConfig`-style file (one named constant per AI task,
   e.g. "routine generation" vs. "quality explanation", each on its own
   cost/quality tier) so a model choice is decided once, in one file, instead
   of picked by hand at every call site.
4. **Shared prompt libraries** — same mechanism as #1; the wizard also offers
   to convert any ad-hoc prompt you already have buried in docs/wikis/code
   into that same `team-prompts/*.md` format.
5. **Shared dev/design check templates** — a GitHub PR template
   (`.github/PULL_REQUEST_TEMPLATE.md`) with a dev checklist (typecheck, lint,
   no secrets, tests) and a design-review checklist
   (`docs/design-review-checklist.md`) scoped to your project's actual
   screens/pages.
6. **Automated PR defect analysis** — a GitHub Actions workflow that runs on
   every PR, sends the diff to an LLM against the same security-review
   checklist from #1, and posts findings as a PR comment.
7. **Automated requirement-to-spec translation** — a GitHub Actions workflow,
   gated on a `needs-spec` issue label, that turns a raw issue/ticket into a
   structured spec comment using the `translate-requirement` prompt from #1.
8. **Cost/usage logging + review loop** — a logging function + DB table
   recording every AI call's task, model, token counts, latency, success; plus
   `docs/prompt-cost-review.md`, a weekly-review doc with the actual SQL
   queries and decision rules for when to trim a prompt vs. downgrade a model
   tier vs. investigate failures.

Items 6–8 only generate if the wizard detects a GitHub remote / AI SDK / DB
client respectively — it tells you explicitly when it skips one and why,
rather than writing something that can't work.

## The automatic part — the `SessionStart` hook

`hooks/hooks.json` + `scripts/check-setup-status.sh` run at the start of
every Claude Code session in any project this plugin is installed in. They
check `CLAUDE.md` for the marker `<!-- productiv-setup: installed -->`:

- **Missing** → Claude is told (via hook `additionalContext`) to mention,
  early in the session, that setup is available, and ask before running it.
- **Present** → hook exits silently, nothing happens.

The hook never runs the wizard itself — it only ever prompts Claude to offer.

## Installing this for the team

Repo: https://github.com/dhanuvanth/productiv-tools-plugin

```
/plugin marketplace add dhanuvanth/productiv-tools-plugin
/plugin install productiv-tools
```

Full walkthrough, every wizard question with example answers, and
troubleshooting: see **TEAM_GUIDE.md**.

## Validating changes

```
claude plugin validate .
```

Run this after editing `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`,
or `hooks/hooks.json` — a typo in either breaks the plugin silently otherwise.
