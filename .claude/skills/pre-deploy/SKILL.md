---
name: pre-deploy
description: Run the security and readiness checklist before the platform goes live or before a major release. Use when the user says deploy, go live, launch, publish, or asks if the site is ready or secure.
disable-model-invocation: true
---

# Pre-deploy checklist

Work through every item, then report a table with each item marked ✅ pass, ❌ fail (with the fix) or ⚠️ needs the owner's decision. Don't deploy anything yourself.

## 1. Build health
- [ ] `npm run lint` and `npm run build` both pass with no errors.
- [ ] `npm audit --omit=dev` reports no high or critical vulnerabilities.

## 2. Secrets
- [ ] `ANTHROPIC_API_KEY` is set in the hosting provider's environment settings, not in any committed file.
- [ ] `grep -rn "sk-ant" src/` finds nothing, and no `NEXT_PUBLIC_` variable holds a secret.
- [ ] `.env*`, `/data` and `CLAUDE.local.md` are listed in `.gitignore`.

## 3. Security review
- [ ] Run the `security-auditor` subagent on `src/` and resolve every high or critical finding.
- [ ] Security headers are present: run `curl -sI <url>` and check for `content-security-policy`, `x-frame-options`, `x-content-type-options` and `strict-transport-security`.
- [ ] The site is served over HTTPS only.

## 4. Data
- [ ] **Hosting decision (owner):** production needs `DATABASE_URL` pointing at a hosted PostgreSQL (Supabase transaction pooler, or a managed Postgres). Without it the site falls back to embedded PGlite files in `./data/pglite`, which serverless hosts such as Vercel don't keep between requests. Flag this as ⚠️ if `DATABASE_URL` isn't set for production.
- [ ] There is a backup plan for `data/app.db` (or the hosted DB).

## 5. Content
- [ ] `src/config/site.ts` and `src/content/catalog.ts` hold real company details and services, not the "YourCo" placeholders.
- [ ] `ADMIN_EMAILS` and `NEXT_PUBLIC_SITE_URL` are set on the server; `site.ts` has real company details (no "YourCo").

## 6. Smoke test
- [ ] On the deployed URL: sign up, log in, request a quote, send one assistant message, log out.
