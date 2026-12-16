---
paths:
  - "src/lib/ai.ts"
  - "src/app/api/**/*.ts"
  - "src/app/actions/quotes.ts"
  - "src/content/catalog.ts"
---

# Claude API

- The AI tools are **off** while `site.features.aiTools` is false: their pages, `/api/assistant` and `requestQuote` return 404 / an error. Turning them on needs `ANTHROPIC_API_KEY` and the owner's go-ahead.
- Every Claude call goes through `src/lib/ai.ts`, with model `claude-opus-5-5`.
- Opus 5.5 returns a 400 for `temperature`, `top_p`, `budget_tokens`, `thinking: {type: "disabled"}`, forced `tool_choice` and assistant prefill. Tune with `output_config.effort` instead: the estimator uses `medium`, the chat `low`.
- Every call sends the `server-side-fallback-2026-07-01` beta with `fallbacks: "default"` and checks `stop_reason === "refusal"` before reading content.
- System prompts must stay byte-identical between requests, so prompt caching keeps working. Put dates, names and ids in the user message.
- If you change the `QuoteEstimate` Zod schema, also update `src/app/portal/quotes/[id]/page.tsx`. Old rows in `quotes.estimate_json` keep the old shape, so new fields must be optional when rendered.
- `chat_messages` stores API content blocks verbatim, thinking blocks included. Only ever append new turns; never edit, trim, reorder or rebuild stored ones. A refused turn is not stored.
- Handle errors with SDK classes (`Anthropic.AuthenticationError`, `CredentialsError`, `RateLimitError`), not by matching message strings.
