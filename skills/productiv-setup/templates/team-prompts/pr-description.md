# PR Description

**When to use:** opening a pull request and want a consistent, useful description instead of "updates."

**Fill in:** nothing — run after the branch has commits, point it at the diff vs. the base branch.

---

Look at the full commit history and diff of this branch against its base branch
(not just the latest commit). Draft a pull request with:

1. **Title** — under 70 characters, states the change, not the mechanism
   (e.g. "Fix race condition in session cleanup," not "Update session.ts").
2. **Summary** — 1-3 bullet points, focused on *why*, not a restatement of the diff.
3. **Test plan** — a markdown checklist of what to verify before merging
   (manual steps, existing tests that cover it, tests still needed).

Keep it short enough that a reviewer reads it in under 30 seconds.
