# Code style

- Import from `src/` with the `@/` alias; don't use relative `../../` paths.
- Read the company name, contact details and services from `site` (`src/config/site.ts`) and the catalog (`src/content/catalog.ts`); menus come from `src/config/navigation.ts` instead of hard-coding them in pages.
- Server-only modules start with `import "server-only";`.
- Styling: Tailwind utility classes. Reuse the design tokens (public site: `bg-bg`, `bg-surface`, `text-fg`, `text-fg-muted`, `border-line`, `accent-*`; portal/admin: `navy-*`) and the shared classes (`.h1`–`.h3`, `.btn-*`, `.card`, `.input`, `.label`; see "Design system" in `.claude/CLAUDE.md`) from `src/app/globals.css` rather than styling buttons and inputs from scratch.
- Use the Anthropic SDK's exported types (`Anthropic.Beta.BetaMessageParam`, …) rather than redefining API shapes.
