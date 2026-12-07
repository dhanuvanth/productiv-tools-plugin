---
description: Turn a requirement/ticket into an implementation-ready spec
argument-hint: [requirement text or ticket link]
---

Translate this requirement into an implementation-ready spec:

```
$ARGUMENTS
```

Produce, in this order:
1. **Goal** — one sentence, the user-visible outcome.
2. **In scope / Out of scope** — explicit bullet lists. Flag anything in the
   original text that is ambiguous or missing instead of guessing — list it
   under "Open questions."
3. **Affected areas** — which files/modules/services this likely touches, based
   on the current codebase (look, don't assume).
4. **Acceptance criteria** — a numbered list of testable conditions ("Given X,
   when Y, then Z").
5. **Suggested task breakdown** — ordered list of implementation steps, each
   small enough to be one commit/PR.

Do not start implementing. This is a planning document only.
