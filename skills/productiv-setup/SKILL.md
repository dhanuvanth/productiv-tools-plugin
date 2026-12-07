---
name: productiv-setup
description: Interactive wizard that scaffolds ProductivV's standard AI-dev-tooling stack into a project — CLAUDE.md, Copilot instructions, team prompt library + slash commands, cheap-model routing for routine edits, PR/design checklists, automated PR defect analysis, automated requirement-to-spec translation, and AI cost/usage logging. Use when onboarding a new or existing repo to the ProductivV AI workflow, or when asked to "set up Claude/Copilot for this project," "run productiv setup," or similar.
---

# ProductivV Setup Wizard

You are scaffolding the ProductivV AI-dev-tooling stack into the CURRENT
project. Every template this skill uses lives in `templates/` next to this
file (a copy of a working reference build in the ArchEval project) — read a
template before adapting it, don't write generated files from memory.

Follow this order. Don't skip the detection step to save time — asking a
question the repo already answers is worse than not asking at all.

## Step 1 — Detect what you can, don't ask for it

Look, don't guess:

1. **Package manager / stack** — read `package.json`, `pyproject.toml`,
   `go.mod`, etc. (whichever exists) to get the real lint/test/typecheck
   commands and the language. Use the REAL commands in generated files, not
   assumed ones (`npm run lint` is a guess; a script literally named `lint`
   in `package.json` is a fact).
2. **Existing AI SDK dependency** — grep manifests for `@google/generative-ai`,
   `openai`, `@anthropic-ai/sdk`, etc. This decides which automation-script
   variant you can safely write (this skill ships a tested Gemini variant
   under `templates/scripts/`; for any other vendor, say so explicitly and
   generate a stub + manual instructions instead of guessing at an API you
   haven't verified).
3. **Existing ad-hoc prompts buried in code** — grep for large string
   literals passed into a detected AI SDK's call (e.g. a multi-line template
   literal passed to `generateContent`/`chat.completions.create`). If found,
   list them to the user and offer to extract them into `prompts/*.md` the
   same way ArchEval's `services/gemini.ts` was refactored — don't do this
   silently, confirm the list first (it changes behavior-adjacent code).
4. **Git remote / GitHub** — `git remote -v`. If there's no GitHub remote,
   skip anything in `templates/workflows/` later and say so instead of
   writing unusable `.github/workflows/*.yml`.
5. **Existing `CLAUDE.md` / `.github/copilot-instructions.md`** — if present,
   you will be APPENDING missing sections, never overwriting. If a section
   with the same heading already exists, leave it alone and tell the user
   instead of duplicating or clobbering it.
6. **Existing database client** (Supabase, Postgres, etc.) — only offer the
   usage-logging piece if one exists; otherwise note it as a manual
   prerequisite.

## Step 2 — Ask only what can't be detected

Use `AskUserQuestion` for these — this is the part a scan of the repo cannot
answer, per the user's own framing: the team's judgment calls, not the code's.

1. **What counts as "routine" here?** One or two concrete examples of
   mechanical/low-risk edits in *this* project (e.g. "typo fixes," "renaming
   a prop," "updating a config value"). This seeds the model-routing rule —
   don't invent examples yourself.
2. **Which team prompts to install** (multiSelect): offer the ones in
   `templates/team-prompts/` (add-unit-tests, security-review,
   translate-requirement, pr-description) plus an "other / we'll add our own"
   option. If they have existing ad-hoc prompts in docs/wikis they want
   converted, ask them to paste one now as a seed — convert it following the
   pattern in `templates/team-prompts/*.md` (one job, clear inputs, clear
   output format), don't require them to write the `.md` themselves.
3. **Which automations to turn on** (multiSelect, skip entirely if no GitHub
   remote was detected in step 1): automated PR defect analysis, automated
   requirement-to-spec translation (needs an issue label convention — tell
   them it'll gate on a `needs-spec` label), AI cost/usage logging (only
   offer if step 1 found a DB client).
4. **Confirm before any workflow needs a new secret**: tell them exactly
   which secret name(s) they'll need to add in GitHub repo settings
   afterward (e.g. `GEMINI_API_KEY`) — this is a real action they must take,
   not something you can do for them.

## Step 3 — Generate

Only generate what step 1 detected support for and step 2 confirmed. For each
piece, read the matching template file first, then adapt:

- `CLAUDE.md` — append `templates/claude-md-snippet.md`, filling in
  `{{ROUTINE_EXAMPLES}}`, `{{INSTALLED_PROMPT_NAMES}}`,
  `{{INSTALLED_SLASH_COMMANDS}}`, `{{LINT_COMMAND}}`,
  `{{TYPECHECK_OR_TEST_COMMAND}}`, `{{ENV_EXAMPLE_FILE}}` from steps 1-2.
  Also add the line `<!-- productiv-setup: installed -->` near the top of
  the file if it's not already there — this plugin's SessionStart hook
  checks for exactly this marker to avoid asking again on future sessions.
  Add it even if the user declines some pieces; re-running is always
  available manually via this skill, the marker only stops the automatic
  prompt.
- `.github/copilot-instructions.md` — same substitution with
  `templates/copilot-instructions-snippet.md`.
- `team-prompts/*.md` + `.claude/commands/*.md` — copy only the ones chosen
  in step 2, plus any newly-converted prompt from an existing doc.
- `.claude/agents/quick-task.md` — copy as-is; it's generic.
- Model-routing config — if the stack is TypeScript/JavaScript, write a
  `modelConfig`-equivalent file following ArchEval's
  `services/modelConfig.ts` shape (one named constant per task, a one-line
  comment on each explaining why that tier). For any other language, don't
  invent idiomatic code from scratch — write the same decision as a short
  section in `CLAUDE.md` instead and say that explicitly.
- `.github/PULL_REQUEST_TEMPLATE.md` + `docs/design-review-checklist.md` —
  copy `templates/PULL_REQUEST_TEMPLATE.md` and
  `templates/docs/design-review-checklist.md`, replacing the
  `{{SCREEN_LIST}}` placeholder with real screen/page names found by a quick
  `Glob`/`Grep` of the project (routes, pages, views — whatever that
  framework calls them). Skip this pair if the project has no UI.
- CI automations chosen in step 2 — copy the matching pair from
  `templates/workflows/` and `templates/scripts/` (Gemini variant only, per
  step 1's SDK detection; otherwise write the workflow file with the script
  step replaced by a `# TODO: <vendor> is not a tested variant of this
  skill — port scripts/gemini-pr-review.mjs's structure to <vendor>'s SDK`
  comment, not silently skipped).
- Usage logging — only if confirmed: adapt the `logAiUsage`
  function/table-SQL shape from ArchEval's `services/database.ts` to the
  project's actual DB client, plus `docs/prompt-cost-review.md` from
  `templates/docs/prompt-cost-review.md`.

Run whatever typecheck/lint command step 1 found, on everything you wrote.

## Step 4 — Report

End with a plain list, three columns: **Created** (files written),
**Skipped** (what you deliberately didn't generate and why — missing GitHub
remote, unsupported SDK vendor, no DB client, etc.), **Manual steps left**
(secrets to add, and the exact names, in GitHub repo settings; anything
flagged as a TODO in step 3). Don't claim something works end-to-end if it
hasn't actually been run against a real PR/issue — say so, same as the
ArchEval build this skill is based on.
