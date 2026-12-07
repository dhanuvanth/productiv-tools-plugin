<!--
  Auto-loaded by GitHub Copilot Chat for every request in this repo —
  equivalent of CLAUDE.md, but for Copilot instead of Claude Code. Keep this
  in sync with CLAUDE.md at the repo root; that file is the source of truth.
-->

## Team conventions

- Reusable dev-task prompts ({{INSTALLED_PROMPT_NAMES}}) live in
  `team-prompts/` — read the matching file there and follow it instead of
  writing a one-off prompt.
- Run `{{LINT_COMMAND}}` and `{{TYPECHECK_OR_TEST_COMMAND}}` before
  considering a change done.
- Never hardcode secrets; use environment variables (see `{{ENV_EXAMPLE_FILE}}`).
