# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

<!--
Maintainer notes (stripped before Claude sees this file):
- Keep this file under ~100 lines. Only write what Claude can't learn by reading the code.
- Rules that apply to part of the code go in .claude/rules/ with a `paths:` filter.
- Rules that must NEVER be broken go in .claude/settings.json (deny rules / hooks), not here.
- Run `/doctor prompt-audit` now and then to find stale or conflicting instructions.
-->

@../AGENTS.md

Website and client portal for a product-development company: it designs, engineers, prototypes and sets up manufacturing for other companies' products. The main conversion path is the **Start a project** form. Company: **Prism Global** (logo `public/brand/`). Two Claude-powered tools (quote estimator, assistant chat) are built but **switched off** (`site.features.aiTools = false`); while off, the AI Tools menu shows one general "Coming soon" page with a waitlist. The owner hasn't decided which AI tools to build: don't name or promise specific AI features. Stack: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, PostgreSQL (`postgres` driver; embedded PGlite when `DATABASE_URL` is unset), `@anthropic-ai/sdk`.

## Commands

Run from this folder (`client-platform/`), never from the parent `Project/` folder.

```bash
npm run dev          # http://localhost:3000 — the site is unreachable unless this is running
npm run build        # production build + type-check: the real "is it done?" check
npm run lint         # ESLint
npx tsc --noEmit     # type-check only
npx next typegen     # regenerate PageProps/LayoutProps route types after adding a route
```

No test suite yet. Verify UI changes by running `npm run dev` and opening the page.
AI features need `ANTHROPIC_API_KEY` in `.env.local` (template: `.env.example`).

## Architecture

```
Browser
  │
  ├── Public site  src/app/(site)/          home, services[/slug], industries[/slug], process, ai-tools[/tool],
  │                                         about, case-studies, contact, start-a-project[/thanks], login, signup
  │                                         header: 4 mega menus built from src/config/navigation.ts
  │
  ├── Client portal  src/app/portal/        dashboard (my project requests); quote + assistant 404 while AI is off
  ├── Owner view     src/app/admin/requests  project requests + waitlist (ADMIN_EMAILS allowlist)
        │
        ├─ form submit ──► Server actions   src/app/actions/   auth · projects · waitlist · quotes
        └─ chat fetch  ──► Route handler    src/app/api/assistant/route.ts  (streams plain text)
                                 │
                 ┌───────────────┼──────────────────────┐
                 ▼               ▼                      ▼
          src/lib/auth.ts   src/lib/data.ts       src/lib/ai.ts ──► Claude API (claude-opus-5-5)
          sessions,         per-user queries           ▲
          passwords         (always scoped to          │ system prompts built from
                 │           the current user)         │
                 ▼               ▼                src/content/catalog.ts ◄── also renders
          src/lib/db.ts ──► PostgreSQL (DATABASE_URL) or PGlite ./data/pglite the public service pages
          tables: users · sessions · project_requests · waitlist · quotes · chat_messages · rate_limits

  src/lib/security.ts  rate limits · client IP · same-origin check (used by actions + route handler)
  next.config.ts       security headers on every response
```

**Two sources of truth:**
- `src/content/catalog.ts` holds service groups → services, industries, the 5 process phases, FAQs, AI tools and case studies. It feeds the pages, the header/footer menus and the AI prompts.
- **Testimonials** are in `testimonials` in `catalog.ts`: real quotes only, with the client's permission. The section is hidden while the list is empty.
- **Blog ("Insights")**: Markdown files in `content/blog/` (copy `_template.md`), loaded by `src/lib/blog.ts`, rendered with `react-markdown` (raw HTML ignored; images only from `public/blog/`). Pages: `/insights`, `/insights/[slug]` and `/insights/category/[category]`. The menu and footer link and the homepage block appear only once a non-draft post exists. A new post needs a rebuild/redeploy.
- `src/config/site.ts` holds the company name, contact details, homepage stats (null = hidden; never invent numbers), certifications and the `features.aiTools` flag. From prismglobal.in the owner allowed **only** the name, logo, LinkedIn, the 4 client names and the contact email, phone and address. Use nothing else from that site (services, stats, wording).

**Design system** (`src/app/globals.css`): the public site uses `.theme-dark` (near-black + teal from the logo; the class is on the wrapper in `(site)/layout.tsx`). A `.theme-light` alternative (warm ivory; its accent overrides are still the wine trial) exists but is unused. Logo `public/brand/prism-mark-transparent.png` (original colours, transparent background, works on both themes); the source with a black background is `prism-mark.png`, the full logo `prism-logo-full.jpg`. The recoloured trial logos were moved out of the app to `../_removed-files/brand-trial-logos/` (2026-12-16). Effects drawn in white need a `.theme-light` override in globals.css. Portal and admin stay light. Use the theme-aware tokens `bg-bg`, `bg-surface`, `bg-surface-2`, `border-line`, `border-line-strong`, `text-fg`, `text-fg-muted`, `text-fg-subtle`; on dark, accent text is `accent-400` and `accent-500` is a fill with `text-ink`. Font: **Geist** for everything (Swiss style: medium weight, tight tracking), Geist Mono for eyebrows and labels. Classes: `.display/.h1/.h2/.h3/.lead/.eyebrow/.kicker`, `.btn-primary/.btn-secondary`, `.card`, `.spotlight` (with `<SpotlightGroup>`), `.badge`, `.input`, `.alert-error`, `.container-site`, `.section`, `.article` (blog body); backdrops `<HeroBackdrop>`, `.bg-grid`, `.bg-glow`, `.bg-grain`; scroll animation `<Reveal>`. Component classes are in `@layer components`, so utilities on the same element win. All text pairs pass WCAG AA; don't use `text-white/NN` or `navy-*` on the public site.

**Request flows:**
- **Start a project:** `ProjectForm` (3 steps with JS, one long form without) posts to `submitProject`, which validates with Zod, rate-limits per IP, saves `project_requests` (linked to the user if logged in) and redirects to `/start-a-project/thanks`. A hidden `website` field is a bot honeypot.
- **Sign up / log in:** the form calls a server action in `actions/auth.ts`, which writes the `users` and `sessions` rows, sets an httpOnly `session` cookie, and redirects to `/portal`.
- **Instant quote:** the form calls `requestQuote`, which validates the input with Zod. `estimateQuote()` in `ai.ts` returns structured output (`QuoteEstimate`), which is saved to `quotes.estimate_json`. The user is then redirected to `/portal/quotes/[id]`, which renders the estimate.
- **Assistant:** `POST /api/assistant` loads the user's `chat_messages`, appends the new message and streams Claude's reply. When the reply finishes, both turns are appended to the table. Refused turns are not saved.

## Security model

Each request passes these layers. New code must keep every layer; the details are in `.claude/rules/security.md`.

1. **Headers** (`next.config.ts`): CSP `frame-ancestors`, no-sniff, HSTS in production.
2. **Origin:** server actions are checked by Next.js; route handlers call `isSameOrigin()`.
3. **Rate limit:** `rateLimit()` on login, signup, project requests, waitlist, quotes and chat. Limits are in `LIMITS` in `src/lib/security.ts`.
4. **Session:** `getCurrentUser()` / `getOptionalUser()` inside each action or handler.
5. **Validation:** a Zod schema with max lengths on every input.
6. **Data scope:** every query is filtered by the current user's id, through `src/lib/data.ts`.

Hard limits are enforced in `.claude/settings.json`: Claude can't read or edit `.env*` or `data/`, and a Stop hook blocks finishing while `tsc` fails.

## Claude Code toolkit

- **Rules** (`.claude/rules/`, load automatically for matching files): `security`, `nextjs`, `claude-api`, `data-and-auth`, `frontend/react`, `code-style`.
- **Skills:** `/add-service` (catalog changes), `/add-page` (new public or portal page), `/pre-deploy` (go-live checklist; run only by the user).
- **Agents:** `code-reviewer` (after a feature), `security-auditor` (before deploying, or after auth or data changes).

## Decisions (and why)

- **Plain SQL on PostgreSQL instead of Prisma or another ORM:** the owner wants a standard database they can run themselves (local PostgreSQL or Supabase); no migration tooling to learn. The schema is `CREATE TABLE IF NOT EXISTS` in `src/lib/db.ts`. PGlite (embedded Postgres) keeps the site running with no setup.
- **Hand-rolled session auth instead of an auth library:** it's a single small portal with email and password only.
- **No middleware/proxy for auth:** every action, route handler and data reader checks the session itself, close to the data.
- **Chat history is stored server-side and only ever appended to:** Claude Opus 5.5 rejects replayed history whose earlier turns were edited.

## Team preview on GitHub Pages

`.github/workflows/pages-preview.yml` publishes a static copy on every push to `main` (https://jay99676.github.io/PGTT-Main/). On GitHub's checkout, `scripts/pages-preview/prepare.mjs` deletes portal/admin/api, swaps the server actions for "this is a preview" stubs and drops `instant`; `PAGES_PREVIEW=1` in `next.config.ts` turns on `output: "export"` with basePath and turns off Cache Components; `flatten-prefetch.mjs` fixes prefetch file names. `prepare.mjs` uses exact text matches on the login, signup and start-a-project pages: if you change those lines, update the script, or the preview build fails (on purpose). Never run `prepare.mjs` in the working folder.

## Gotchas

- `cacheComponents` is on. Reading cookies, params or searchParams, or querying the DB, outside `<Suspense>` fails the build. The full rules are in `.claude/rules/nextjs.md`.
- Page and layout files may only export names Next.js recognizes. Put shared UI in `src/components/<group>/`: `layout`, `home`, `sections`, `forms`, `blog`, `portal`, `ui` (folder map in README.md).
- The project sits in OneDrive. If `npm run build` fails with `EPERM ... unlink .next/server/...`, delete `.next/server` and `.next/static` and build again.
- The production server must be restarted after `npm run build`. A stale `next start` serves old code.
- The owner is not a developer. Explain results in plain language and say which page to open to see a change.
