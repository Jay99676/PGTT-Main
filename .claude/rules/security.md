---
paths:
  - "src/**/*.{ts,tsx}"
  - "next.config.ts"
---

# Security

The platform holds client designs, quotes and accounts, and every AI call costs money. Treat each item as a requirement and flag any exception to the owner.

## Every request that reads or changes data
- **Authenticate and authorize at the data:** call `getCurrentUser()` / `getOptionalUser()` inside the action or route handler itself, and scope every SQL query to that user (`WHERE user_id = $1`). Never trust an id that came from the client without checking ownership.
- **Validate all input with Zod**, including `FormData`, JSON bodies, `params` and `searchParams`. Put a `.max()` on every string.
- **Parameterized SQL only** (`query("... WHERE id = $1", [value])`). Never build SQL with template strings.

## Abuse and cost
- New endpoints that call Claude or accept credentials need a `rateLimit()` from `src/lib/security.ts`. Add the limit to `LIMITS` there with a comment saying why.
- Route handlers that change state check `isSameOrigin(req)` first. Server actions get this check from Next.js automatically.
- The assistant's history is capped at `MAX_CHAT_MESSAGES`. Raising the cap raises the cost of every chat request.

## Secrets and data exposure
- The API key and other secrets come from `process.env` in `src/lib/` only. Never use a `NEXT_PUBLIC_` prefix for a secret, because that sends it to the browser.
- Return only what the UI needs. Never send `password_hash`, session tokens, other people's project requests or another user's data to a client component.
- Log errors server-side with `console.error`. Show users generic messages without stack traces or SDK error text.
- Never use `dangerouslySetInnerHTML` with user or AI text. React's escaping is the XSS defence, and AI output counts as untrusted text.

## AI (prompt injection)
- User and client text goes **only** into `user` messages, never into the system prompt.
- The assistant has no tools and no database access. Keep it that way unless the owner agrees: a tool that reads data must be scoped to the current user.

## Auth details
- The login error is always "Incorrect email or password". `checkCredentials` compares against a dummy hash when the email is unknown, so failed logins take the same time; keep that.
- Session cookie: `httpOnly`, `sameSite: "lax"`, and `secure` in production. Don't weaken these.
- Security headers live in `next.config.ts`. Don't remove them; if you add third-party scripts, update the CSP deliberately.
