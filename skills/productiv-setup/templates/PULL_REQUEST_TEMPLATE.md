## What changed and why

<!-- 1-3 sentences. The *why*, not a restatement of the diff. -->

## Dev checklist

- [ ] `npx tsc --noEmit` passes
- [ ] `npm run lint` passes
- [ ] No hardcoded secrets (API keys, tokens) — `VITE_*` env vars only
- [ ] New/changed logic has tests, or there's a one-line reason it doesn't need any
- [ ] No `console.log` left in

## Design checklist (skip if this PR has no UI change)

See [docs/design-review-checklist.md](../docs/design-review-checklist.md) for the full list. Minimum bar:

- [ ] Checked at mobile width (not just desktop)
- [ ] Keyboard-navigable (tab order, focus visible)
- [ ] No layout shift / broken state while the Gemini call is in flight (loading state shown)

## Test plan

<!-- How a reviewer verifies this, step by step. -->
