# Prompt Cost & Quality Review

Every Gemini call in `services/gemini.ts` now logs to the `ai_usage_log`
Supabase table (see `services/database.ts` for the schema): which task, which
model, token counts, latency, and whether it succeeded. This is what "continuous
prompt optimization" actually runs on — without this, you're guessing.

## Weekly check (5-10 minutes)

Run these against `ai_usage_log` in the Supabase SQL editor:

```sql
-- Cost/volume by task — where is spend actually going?
select task, model, count(*) as calls,
       avg(prompt_tokens) as avg_prompt_tokens,
       avg(response_tokens) as avg_response_tokens,
       avg(latency_ms) as avg_latency_ms
from ai_usage_log
where created_at > now() - interval '7 days'
group by task, model
order by calls desc;

-- Failure rate — is a prompt silently breaking?
select task, model, count(*) filter (where not success) as failures, count(*) as total
from ai_usage_log
where created_at > now() - interval '7 days'
group by task, model;
```

## What to do with the results

- **A task's `avg_prompt_tokens` is large and growing** → the prompt in
  `prompts/*.md` or `team-prompts/*.md` has accumulated cruft (old examples,
  repeated instructions). Trim it, re-test, compare before/after cost.
- **Failure rate is non-zero** → read a few failed rows' context, check if
  the prompt is asking for something the model can't reliably produce (e.g.
  a JSON shape it keeps getting wrong) — fix the prompt, not just the error handling.
- **A task on `gemini-2.5-pro` has low `avg_response_tokens` and no failures**
  → it may not need the expensive model. Try `gemini-2.5-flash` in
  `services/modelConfig.ts`, compare quality on a handful of real examples
  before switching for real (see `GEMINI_MODELS` — this is the one file that
  decides it, per the model-routing rule in `CLAUDE.md`).
- **A prompt file changes** → treat it like a code change: PR, review, and
  check this table again the following week to confirm the change actually
  helped instead of assuming it did.

## Where this leads

Once this loop (measure → trim/re-route → re-measure) runs reliably without
someone remembering to do it by hand, the next step is turning "check the
weekly numbers and flag anything worth changing" into its own automation —
same shape as `scripts/gemini-pr-review.mjs` in step 6: a scheduled job reads
`ai_usage_log`, and opens an issue/PR instead of a person running the SQL.
That's the last mile toward autonomous agents this list points at (item 8).
