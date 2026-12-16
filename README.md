# Prism Global — website and client portal

Website and client portal for Prism Global, a product-development partner: design and engineering, prototyping and testing, and manufacturing setup and scale-up.

- **Public site:** home, services, industries, process, about, case studies, insights (blog), contact, and the **Start a project** form.
- **Client portal** (login required): a client's own project requests.
- **Owner view** (`/admin/requests`): incoming project requests and the AI tools waitlist.

Works on phones, tablets and desktops.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS v4 and PostgreSQL.

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

With no `DATABASE_URL` set, the site uses a built-in database stored in `./data/`. See [DATABASE-SETUP.md](DATABASE-SETUP.md) to use your own PostgreSQL or Supabase instead.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site for development |
| `npm run build` | Production build and type-check |
| `npm start` | Run the production build |
| `npm run lint` | Check the code style |

## Where to change things

- Company name, contact details, homepage numbers: `src/config/site.ts`
- Services, industries, process, FAQs, case studies, testimonials: `src/content/catalog.ts`
- Blog posts: Markdown files in `content/blog/` (copy `_template.md`)
- Colours and fonts: `src/app/globals.css`

## Team preview (GitHub Pages)

Every push to `main` publishes a preview of the public pages to
https://jay99676.github.io/PGTT-Main/ (`.github/workflows/pages-preview.yml`).
GitHub Pages has no server, so in the preview the client portal and owner view
are left out and forms show a "this is a preview" message. The real site
needs a host with a server (for example Vercel Pro) and a database.

## Secrets

Never commit `.env.local`. It is listed in `.gitignore`. Use `.env.example` as the template.
