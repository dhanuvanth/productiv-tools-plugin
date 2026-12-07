## Model routing

Routine, mechanical, low-risk edits ({{ROUTINE_EXAMPLES}}) go to the
`quick-task` agent (`.claude/agents/quick-task.md`), which runs on a cheap
model (Haiku). Anything needing design judgment, touching 3+ files, or
involving architecture/security decisions stays on the main session model.
Don't ask which model to use per task — this file's rule decides it.

## Team conventions

- Reusable dev-task prompts ({{INSTALLED_PROMPT_NAMES}}) live in
  `team-prompts/` and are also installed as Claude Code slash commands in
  `.claude/commands/` — use {{INSTALLED_SLASH_COMMANDS}} instead of writing
  these prompts from scratch.
- Run `{{LINT_COMMAND}}` and `{{TYPECHECK_OR_TEST_COMMAND}}` before
  considering a change done.
- Never hardcode secrets; use environment variables (see `{{ENV_EXAMPLE_FILE}}`).
