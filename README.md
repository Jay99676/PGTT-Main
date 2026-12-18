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

With no `DATABASE_URL` set, the site uses a built-in database stored in `./data/`. See [docs/database-setup.md](docs/database-setup.md) to use your own PostgreSQL or Supabase instead.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site for development |
| `npm run build` | Production build and type-check |
| `npm start` | Run the production build |
| `npm run lint` | Check the code style |

## Folder map

```
src/
├── app/                  Pages. The folder name is the web address (Next.js App Router).
│   ├── (site)/           Public website: /, /services, /about, /start-a-project, /login …
│   ├── portal/           Client portal (/portal): login required
│   ├── admin/            Owner view (/admin/requests): only emails in ADMIN_EMAILS
│   ├── actions/          Form handlers that run on the server (sign up, log in, project form …)
│   ├── api/              Server endpoints (AI assistant chat)
│   ├── layout.tsx        Wraps every page (fonts, page title)
│   └── globals.css       Colours, fonts and shared styles
├── components/           Reusable building blocks used by the pages
│   ├── layout/           Header, footer, logo, page title banner
│   ├── home/             Sections that appear only on the home page
│   ├── sections/         Sections reused on many pages (call to action, FAQ, process steps)
│   ├── forms/            Start-a-project, sign-up/log-in, quote and waitlist forms
│   ├── blog/             Blog ("Insights") cards and article rendering
│   ├── portal/           Client portal pieces (portal UI, assistant chat)
│   └── ui/               Small helpers: icons, scroll animation, spotlight effect
├── config/               Company details (site.ts) and the header menus (navigation.ts)
├── content/              Website text: services, industries, FAQs (catalog.ts), form options
└── lib/                  Server-side logic: database, login sessions, security, email, AI, blog loader

content/blog/             Blog posts as Markdown files
public/brand/             Logo images
docs/                     Extra guides (database setup, email setup)
scripts/pages-preview/    Builds the GitHub Pages team preview (used only by GitHub)
.github/workflows/        Automatic publishing of the team preview
```

Files in the main folder (`package.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`) are settings that
Next.js and Node.js expect to find there, so they stay where they are.

## Where to change things

- Company name, contact details, homepage numbers: `src/config/site.ts`
- Services, industries, process, FAQs, case studies, testimonials: `src/content/catalog.ts`
- Blog posts: Markdown files in `content/blog/` (copy `_template.md`)
- Colours and fonts: `src/app/globals.css`
- Show or hide the client Log in / Create an account links: `features.clientAccounts` in `src/config/site.ts`
- Where "Start a project" enquiries are emailed: see [docs/email-setup.md](docs/email-setup.md)

## Team preview (GitHub Pages)

Every push to `main` publishes a preview of the public pages to
https://jay99676.github.io/PGTT-Main/ (`.github/workflows/pages-preview.yml`).
GitHub Pages has no server, so in the preview the client portal and owner view
are left out and forms show a "this is a preview" message. The real site
needs a host with a server (for example Vercel Pro) and a database.

## Secrets

Never commit `.env.local`. It is listed in `.gitignore`. Use `.env.example` as the template.
