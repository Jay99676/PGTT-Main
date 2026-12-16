---
name: add-page
description: Add a new page to the public website or the client portal with the correct layout, Suspense pattern and access control. Use when the user asks for a new page, section, or portal screen.
argument-hint: "[public|portal] [page name]"
---

# Add a page

1. **Decide where it goes:**
   - **Public** (anyone can see it): `src/app/(site)/<name>/page.tsx`. It gets the site header and footer automatically.
   - **Portal** (clients only): `src/app/portal/<name>/page.tsx`. It gets the sidebar. Also add the link to the `nav` array in `src/app/portal/layout.tsx`.
2. **Public page:** a plain server component, plus `export const metadata = { title: "…" }`. Reuse `PageHero` and `CallToAction` from `src/components/` and read text from `site` / `catalog` rather than hard-coding it. Add the link to `mainNav` in `src/config/site.ts` if it belongs in the header.
3. **Portal page:** keep the page component static. Anything that needs the user or the database goes in an async child wrapped in `<Suspense fallback={<Skeleton />}>`:
   ```tsx
   export default function Page() {
     return (<><PageTitle title="…" /><Suspense fallback={<Skeleton />}><Content /></Suspense></>);
   }
   async function Content() {
     const items = await listMyThings(); // a reader in src/lib/data.ts that calls getCurrentUser()
     return …;
   }
   ```
   New data must come from a reader in `src/lib/data.ts` that is scoped to the current user (see `.claude/rules/security.md`).
4. Export only `default`, `metadata` / `generateMetadata` and `generateStaticParams` from the page file. Shared pieces go in `src/components/`.
5. Run `npx next typegen` and `npm run build`. Confirm the route appears in the build output.
6. Tell the user the URL to open, e.g. `http://localhost:3000/<name>`.
