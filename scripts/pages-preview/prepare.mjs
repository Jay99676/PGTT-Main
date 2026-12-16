// Prepares a throwaway copy of the project for the GitHub Pages preview.
// Run ONLY by .github/workflows/pages-preview.yml, on GitHub's fresh checkout:
// it deletes and rewrites files in place. Never run it in your own project folder.
//
// GitHub Pages serves plain files, with no server. So the preview:
//   - removes the client portal, owner view and chat endpoint (they need a server)
//   - replaces the form-sending server actions with stand-ins that explain
//     "this is a preview, forms can't be sent"
//   - drops per-visitor parts of three pages (login/sign-up return links, form prefill)
//   - tells search engines not to index the preview
// Each text replacement must match exactly once, or the build stops with an
// error, so a page change can never silently produce a broken preview.

import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

if (!process.env.GITHUB_ACTIONS && process.argv[2] !== "--i-am-in-a-copy") {
  console.error("Refusing to run outside GitHub Actions: this script deletes files.");
  process.exit(1);
}

const root = process.cwd();
const p = (f) => path.join(root, f);
const write = (f, s) => writeFileSync(p(f), s.trimStart());

function replaceOnce(file, from, to) {
  const s = readFileSync(p(file), "utf8").replace(/\r\n/g, "\n");
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`${file}: expected 1 match for ${JSON.stringify(from)}, found ${n}`);
  writeFileSync(p(file), s.replace(from, to));
}

// 1. Server-only routes.
for (const dir of ["src/app/portal", "src/app/admin", "src/app/api"]) {
  if (!existsSync(p(dir))) throw new Error(`missing ${dir}`);
  rmSync(p(dir), { recursive: true });
}

// 2. Stand-ins for the server actions (same names and types; they run in the browser).
const email = /email:\s*"([^"]+)"/.exec(readFileSync(p("src/config/site.ts"), "utf8"))?.[1] ?? "us";
const msg = `This is a preview of the website, so forms can't be sent yet. Please email ${email}.`;

write("src/app/actions/auth.ts", `
export type FormState = { error?: string } | undefined;
export async function signup(_prev: FormState, _formData: FormData): Promise<FormState> {
  return { error: ${JSON.stringify(msg)} };
}
export async function login(_prev: FormState, _formData: FormData): Promise<FormState> {
  return { error: ${JSON.stringify(msg)} };
}
export async function logout() {}
`);
write("src/app/actions/projects.ts", `
export type ProjectFormState = { error?: string; field?: string } | undefined;
export async function submitProject(_prev: ProjectFormState, _formData: FormData): Promise<ProjectFormState> {
  return { error: ${JSON.stringify(msg)} };
}
`);
write("src/app/actions/waitlist.ts", `
export type WaitlistState = { error?: string; ok?: string } | undefined;
export async function joinToolWaitlist(_prev: WaitlistState, _formData: FormData): Promise<WaitlistState> {
  return { error: ${JSON.stringify(msg)} };
}
`);
write("src/app/actions/quotes.ts", `
export type QuoteFormState = { error?: string } | undefined;
export async function requestQuote(_prev: QuoteFormState, _formData: FormData): Promise<QuoteFormState> {
  return { error: ${JSON.stringify(msg)} };
}
`);

// 3. Pages that read per-visitor data (the address bar, or who is logged in).
replaceOnce("src/app/(site)/login/page.tsx", "<WithNext searchParams={searchParams} />", "<LoginForm />");
replaceOnce("src/app/(site)/signup/page.tsx", "<WithNext searchParams={searchParams} />", "<SignupForm />");
replaceOnce("src/app/(site)/start-a-project/page.tsx", "<PrefilledForm />", "<ProjectForm services={serviceOptions} />");

// 4. `export const instant = false` is a Cache Components setting, which the
//    preview has switched off (next.config.ts); Next.js rejects it there.
for (const file of readdirSync(p("src/app"), { recursive: true })) {
  if (!/\.tsx?$/.test(file)) continue;
  const f = path.join("src/app", file);
  const s = readFileSync(p(f), "utf8");
  const t = s.replace(/^export const instant = false;\r?\n/m, "");
  if (t !== s) writeFileSync(p(f), t);
}

// 5. Keep the unfinished preview out of search engines.
write("src/app/robots.ts", `
import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
`);
replaceOnce("src/app/sitemap.ts", "export default", 'export const dynamic = "force-static";\nexport default');

console.log("Pages preview prepared.");
