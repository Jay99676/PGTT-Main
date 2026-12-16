---
paths:
  - "src/components/**/*.tsx"
  - "src/app/**/*.tsx"
---

# React

- A `"use client"` file must never import from `src/lib/`: those modules are `server-only` and pull in the database driver and the API key. Pass plain data down as props instead (see how `QuoteForm` receives the service options).
- Forms: `useActionState(serverAction, undefined)` plus a native `<form action={action}>`. Show `state.error` and disable submit while `pending`. Keep forms working without JavaScript; the end-to-end check submits them that way.
- The assistant chat streams **plain text** from `POST /api/assistant`, not SSE. If you change the format, change `route.ts` and `assistant-chat.tsx` together.
