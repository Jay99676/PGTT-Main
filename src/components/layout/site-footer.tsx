import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { site } from "@/config/site";
import { industries, services } from "@/content/catalog";

function columns(hasInsights: boolean) {
  return [
    { title: "Services", links: services.map((s) => ({ href: `/services/${s.slug}`, label: s.name })) },
    { title: "Industries", links: industries.map((i) => ({ href: `/industries/${i.slug}`, label: i.name })) },
    {
      title: "Company",
      links: [
        { href: "/about", label: "About us" },
        { href: "/process", label: "How we work" },
        { href: "/case-studies", label: "Case studies" },
        ...(hasInsights ? [{ href: "/insights", label: "Insights" }] : []),
        { href: "/contact", label: "Contact" },
        { href: "/start-a-project", label: "Start a project" },
      ],
    },
    {
      title: "Clients",
      links: [
        { href: "/ai-tools", label: "AI tools (coming soon)" },
        ...(site.features.clientAccounts
          ? [
              { href: "/login", label: "Client login" },
              { href: "/signup", label: "Create an account" },
            ]
          : []),
      ],
    },
  ];
}

export function SiteFooter({ hasInsights = false }: { hasInsights?: boolean }) {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg text-fg-muted">
      <div className="container-site grid gap-14 pt-20 pb-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo onSite />
          <p className="mt-5 max-w-xs text-[15px] text-fg-muted">{site.tagline}</p>
          <ul className="mt-8 space-y-3.5 text-sm">
            <li className="flex gap-3">
              <Mail size={17} aria-hidden className="mt-0.5 shrink-0 text-accent-400" />
              <a href={`mailto:${site.contact.email}`} className="transition-colors hover:text-fg">{site.contact.email}</a>
            </li>
            <li className="flex gap-3">
              <Phone size={17} aria-hidden className="mt-0.5 shrink-0 text-accent-400" />
              <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-fg">{site.contact.phone}</a>
            </li>
            <li className="flex gap-3">
              <MapPin size={17} aria-hidden className="mt-0.5 shrink-0 text-accent-400" />
              <span className="max-w-xs">{site.contact.address}</span>
            </li>
          </ul>
          <a
            href={site.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm text-fg transition-colors hover:border-fg-subtle"
          >
            <LinkedInMark /> Follow us on LinkedIn <ArrowUpRight size={14} aria-hidden className="text-fg-subtle" />
          </a>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
          {columns(hasInsights).map((col) => (
            <div key={col.title}>
              <p className="eyebrow text-fg-subtle">{col.title}</p>
              <ul className="mt-5 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-fg">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Oversized wordmark: decorative signature along the bottom edge. */}
      <div aria-hidden className="container-site select-none">
        <p className="text-fade -mb-[0.18em] text-[clamp(2.5rem,15vw,14rem)] leading-none font-medium tracking-[-0.06em] whitespace-nowrap opacity-[0.14]">
          {site.name}
        </p>
      </div>

      <div className="relative border-t border-line bg-bg">
        <div className="container-site flex flex-col gap-2 py-6 text-sm text-fg-subtle sm:flex-row sm:justify-between">
          <p>© {site.name}. All rights reserved.</p>
          <p className="flex gap-6">
            <Link href="/privacy" className="hover:text-fg">Privacy</Link>
            <Link href="/terms" className="hover:text-fg">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function LinkedInMark() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
