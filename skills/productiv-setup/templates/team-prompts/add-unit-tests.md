# Add Unit Tests

**When to use:** a function, component, or module has little or no test coverage.

**Fill in:** `[FILE OR FUNCTION]`

---

Write unit tests for `[FILE OR FUNCTION]`.

Requirements:
1. Use the project's existing test framework and conventions (check a neighboring `*.test.ts`/`*.spec.ts` file first; if none exists, pick the simplest setup already in `package.json`).
2. Follow Arrange-Act-Assert structure, one behavior per test, descriptive test names (e.g. `returns X when Y`).
3. Cover: the normal/happy path, at least one edge case, and at least one error/invalid-input case.
4. Do not test implementation details (private internals, exact call counts) — test observable behavior only.
5. Do not modify the source file unless it is literally untestable as written (e.g. hidden side effects with no seam) — if so, stop and explain what minimal change would make it testable, instead of guessing.
6. After writing the tests, run them and show the result.
