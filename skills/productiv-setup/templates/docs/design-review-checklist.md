# Design Review Checklist

Run through this before merging any change to a user-facing screen or component.

<!-- {{SCREEN_LIST}} : replace this line with the project's actual screen/page/component names, found by scanning the codebase (e.g. routes, views, pages). Do not leave the placeholder in the generated file. -->

## Layout

- [ ] Checked at 375px (mobile) and 1440px (desktop) widths, not just whatever
      size the editor window happened to be
- [ ] No horizontal scroll at any width
- [ ] Long content (long user input, long AI-generated text) doesn't break
      the layout — test with a long/edge-case value, not just demo data

## States

- [ ] Loading state shown while waiting on any external/AI/API call
- [ ] Error state shown if that call fails — not a silent failure
- [ ] Empty state considered (zero items, first-run)

## Accessibility

- [ ] Every interactive element reachable by keyboard (Tab), focus visibly shown
- [ ] Form inputs have associated labels, not placeholder-only
- [ ] Color is not the only way information is conveyed

## Consistency

- [ ] Reuses existing components/spacing/type scale instead of inventing new ones
- [ ] Shared chrome (nav, header, footer) behaves the same across all screens
      unless there's a stated reason

Mark N/A items explicitly rather than leaving them unchecked with no comment.
