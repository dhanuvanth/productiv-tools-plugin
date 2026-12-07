# Translate Requirement to Spec

**When to use:** turning a PRD, ticket, or stakeholder description into something a developer can start building from.

**Fill in:** `[PASTE REQUIREMENT TEXT OR TICKET LINK]`

---

Translate this requirement into an implementation-ready spec:

```
[PASTE REQUIREMENT TEXT OR TICKET LINK]
```

Produce, in this order:
1. **Goal** — one sentence, the user-visible outcome.
2. **In scope / Out of scope** — explicit bullet lists. Flag anything in the
   original text that is ambiguous or missing (e.g. no error-state behavior
   specified) instead of guessing — list it under "Open questions."
3. **Affected areas** — which files/modules/services this likely touches, based
   on the current codebase (look, don't assume).
4. **Acceptance criteria** — a numbered list of testable conditions ("Given X,
   when Y, then Z").
5. **Suggested task breakdown** — ordered list of implementation steps, each
   small enough to be one commit/PR.

Do not start implementing. This is a planning document only.
