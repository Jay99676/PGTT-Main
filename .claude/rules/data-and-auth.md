---
paths:
  - "src/lib/**/*.ts"
  - "src/app/actions/**/*.ts"
  - "src/app/api/**/*.ts"
---

# Data and auth

- PostgreSQL via `src/lib/db.ts`: `DATABASE_URL` (own PostgreSQL or Supabase transaction pooler; `postgres` driver with `prepare: false`) or, when unset, embedded PGlite in `./data/pglite` (override with `DATABASE_PATH`). Use `query()` / `queryOne()` with `$1, $2` placeholders; both are async.
- The schema is `CREATE TABLE IF NOT EXISTS` in `SCHEMA` (run once per process under an advisory lock, with RLS enabled and no policies so Supabase's public API can't read tables). In dev, change it there and delete `data/pglite`. Where real client data exists, add an explicit `ALTER TABLE` instead.
- `query()` calls `await io()` first, so Cache Components treats results as request-time data; callers still render inside `<Suspense>`.
- Use `getCurrentUser()` (redirects to `/login`) in pages and server actions. Use `getOptionalUser()` in route handlers and return 401.
- New per-user readers go in `src/lib/data.ts`. They call `getCurrentUser()` themselves and filter with `WHERE user_id = $1`, so no caller can pass another client's id.
- Server actions: validate `FormData` with Zod and return `{ error }` for the form. Call `redirect()` only after the try/catch, because `redirect` works by throwing.
- Store only the SHA-256 hash of session tokens; the raw token exists only in the httpOnly `session` cookie. Expired sessions are purged in `startSession()`.
- Tables: `users`, `sessions`, `project_requests` (`user_id` nullable, `ON DELETE SET NULL`: anonymous requests are allowed), `waitlist`, `quotes`, `chat_messages`, `rate_limits`. Other user-owned tables use `ON DELETE CASCADE`.
- Owner-only readers (`adminList*` in `data.ts`) check the `ADMIN_EMAILS` allowlist themselves; the admin page shows a 404 to everyone else.
- Security rules (rate limits, origin checks, what may reach the browser) are in `.claude/rules/security.md`.
