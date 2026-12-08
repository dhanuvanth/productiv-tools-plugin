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

## What setup actually builds — in detail

Running `/productiv-setup` (or saying yes when Claude offers it) scaffolds
up to eight pieces. Each only gets generated if it applies to your project —
the wizard says explicitly when it skips one and why.

| # | Piece | Files it writes | Why |
|---|-------|------------------|-----|
| 1 | Team prompt library | `team-prompts/*.md`, `.claude/commands/*.md` | Reusable prompts (unit tests, security review, requirement translation, PR description) as both plain docs and `/slash-commands` |
| 2 | Auto-loaded team instructions | `CLAUDE.md`, `.github/copilot-instructions.md` | Both Claude Code and Copilot start every session already knowing your stack and conventions — no one repeats context by hand |
| 3 | Cheap-model routing | `.claude/agents/quick-task.md`, a `modelConfig`-style file | Routine/mechanical edits run on a lower-cost model automatically; no dev picks a model per task |
| 4 | Shared prompt libraries | same as #1, plus converts any ad-hoc prompt you paste in | One format for every reusable team prompt, versioned in the repo |
| 5 | Dev/design check templates | `.github/PULL_REQUEST_TEMPLATE.md`, `docs/design-review-checklist.md` | Every PR gets the same dev + design checklist, scoped to your project's real screens |
| 6 | Automated PR defect analysis | `.github/workflows/*.yml` + a review script | Every PR gets an automatic LLM review against the security checklist, posted as a comment |
| 7 | Automated requirement translation | `.github/workflows/*.yml` + a translation script | An issue labeled `needs-spec` gets turned into a structured spec automatically |
| 8 | AI cost/usage logging | a logging function + DB table, `docs/prompt-cost-review.md` | Every AI call's cost/latency/success gets logged, with a weekly review process to act on it |

Items 6–8 need a GitHub remote, a known AI SDK, and a DB client respectively
— if your project is missing one of those, the wizard skips that piece and
tells you why instead of generating something broken.

## The wizard's questions, verbatim — with example answers

These are the exact questions `/productiv-setup` asks (it never asks
anything the repo scan can already answer). Answers shown are examples —
give the real answer for your project.

---

**Q1. What counts as "routine" here?**
> One or two concrete examples of mechanical/low-risk edits in *this*
> project (e.g. "typo fixes," "renaming a prop," "updating a config value").

*Example answer:* "Typo fixes, renaming props, small 1–2 file tweaks."

*What it produces:* this exact wording gets written into `CLAUDE.md`'s
"Model routing" section, and is what the `quick-task` agent is scoped to.

---

**Q2. Which team prompts to install?** *(pick any number)*
> Offered: `add-unit-tests`, `security-review`, `translate-requirement`,
> `pr-description`, or "other / we'll add our own." If you have existing
> ad-hoc prompts in docs/wikis you want converted, paste one now as a seed.

*Example answer:* "Install all four, plus here's our existing code-review
checklist from Confluence to convert: [pasted text]."

*What it produces:* the chosen `.md` files land in `team-prompts/` and
`.claude/commands/`; any pasted prompt gets rewritten into the same
one-job/clear-inputs/clear-output format and added alongside them.

---

**Q3. Which automations to turn on?** *(pick any number, skipped entirely if
no GitHub remote was found)*
> Offered: automated PR defect analysis, automated requirement-to-spec
> translation (needs a `needs-spec` label convention on your issues), AI
> cost/usage logging (only offered if a DB client was detected).

*Example answer:* "Turn on PR defect analysis and requirement translation,
skip cost logging for now."

*What it produces:* the matching `.github/workflows/*.yml` + script pair for
each one chosen; skipped ones are listed in the final report, not silently
dropped.

---

**Q4. Confirmation before any workflow needs a new secret**
> Claude tells you exactly which secret name(s) you'll need to add in GitHub
> repo settings afterward (e.g. `GEMINI_API_KEY`) — this is a real action
> only you can do.

*Example answer:* "Understood, I'll add `GEMINI_API_KEY`."

*What it produces:* nothing generated here — this is Claude confirming you
know the manual step, which also shows up in the final report's "Manual
steps left" column.

---

## The end-of-run report

Setup always ends with three columns:

- **Created** — files actually written.
- **Skipped** — what wasn't generated and why (no GitHub remote, unsupported
  AI SDK vendor, no DB client, etc.).
- **Manual steps left** — secrets to add (exact names), and where (GitHub
  repo Settings → Secrets and variables → Actions).

Nothing is claimed to work end-to-end unless it's actually been run against
a real PR or issue — if it hasn't, the report says so.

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
