# Security Review

**When to use:** before merging code that touches auth, user input, database queries, file paths, external API calls, or payments.

**Fill in:** `[DIFF / FILE / PR NUMBER]`

---

Review `[DIFF / FILE / PR NUMBER]` for security issues only (not style, not general code quality).

Check specifically for:
- Hardcoded secrets, API keys, tokens, passwords
- SQL/NoSQL injection (string-built queries instead of parameterized ones)
- XSS (unescaped user input rendered as HTML, unsafe `innerHTML`/`dangerouslySetInnerHTML`)
- Path traversal / unsanitized file paths
- Missing authentication or authorization checks on an endpoint or action
- Missing input validation at a trust boundary (user input, external API response)
- Sensitive data in logs, error messages, or URLs/query strings
- Missing rate limiting on a public-facing endpoint

Output format: one finding per line, `path:line — severity (CRITICAL/HIGH/MEDIUM/LOW) — issue — suggested fix`.
If nothing is found in a category, do not mention that category. Do not report style preferences as security findings.
