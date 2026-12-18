---
name: add-service
description: Add, change or remove a service, service group or industry in the catalog (website pages, header/footer menus, Start-a-project form, AI prompts). Use when the user wants to change what the company offers.
---

# Add or update a service

`src/content/catalog.ts` drives the service pages, the Services mega menu, the footer, the Start-a-project checkboxes and the AI prompts. Changing that one file updates all of them.

1. Get these details from the user, asking for anything they haven't given:
   - which group it belongs to (Design & engineering, Prototyping & testing, Manufacturing setup & scale-up), or a new group
   - name and a one-line summary (shown in the menu; keep it under ~50 characters)
   - a short description (2 sentences)
   - 3 deliverables ("What you get") and 3 steps ("How it works")
   - typical duration, and which process phase it belongs to (`brief`, `design`, `prototype`, `manufacturing`, `scale`)
2. Add the entry to the group's `services` array. Pick an `icon` from `src/components/ui/icon.tsx`; to use a new lucide icon, add it to the `icons` map there. Use a kebab-case `slug`; it becomes `/services/<slug>`. Don't change an existing slug: saved project requests reference it.
3. Keep each group at 3–4 services so the mega menu fits without scrolling (NN/g guideline). Industries: update `industries` and each industry's `services` list.
4. Run `npm run build` and confirm the new `/services/<slug>` page appears in the route list.
5. Tell the user what changed in plain language and which page to open to see it.
