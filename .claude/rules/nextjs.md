---
paths:
  - "src/app/**/*.{ts,tsx}"
  - "src/components/**/*.tsx"
  - "next.config.ts"
---

# Next.js 16 (Cache Components)

- Read the matching guide in `node_modules/next/dist/docs/` before using a Next.js API that isn't already used in this repo. Version 16 differs from older docs and examples.
- A component that awaits `cookies()`, `headers()`, `params` or `searchParams`, or queries the database, must render inside `<Suspense>`. The pattern: keep the page shell static and pass the promise to a small async child (see `src/app/portal/quote/page.tsx`).
- `new Date()`, `Math.random()` and `crypto.randomUUID()` during render need `await io()` (from `next/cache`) inside Suspense first; otherwise move them into a server action.
- Public dynamic routes use `generateStaticParams` so they can await `params` without Suspense (see `services/[slug]`).
- Type props with the global `PageProps<"/route">` / `LayoutProps<"/route">`. Don't hand-write params types.
- Don't edit `AGENTS.md`: `next dev` regenerates it.
