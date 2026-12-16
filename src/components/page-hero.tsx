import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export type Crumb = { href?: string; label: string };

/** Decorative glow + fading grid + grain used behind hero areas. */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="bg-grid absolute inset-0" />
      <div className="bg-glow absolute inset-x-0 top-0 h-[600px]" />
      <div className="bg-grain absolute inset-0" />
    </div>
  );
}

/** Hero used at the top of every inner page. */
export function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro: string;
  crumbs?: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <HeroBackdrop />
      <div className="container-site pt-16 pb-20 md:pt-24 md:pb-28">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-10">
            <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs tracking-wide text-fg-subtle uppercase">
              <li>
                <Link href="/" className="hover:text-fg">Home</Link>
              </li>
              {crumbs.map((c) => (
                <li key={c.label} className="flex items-center gap-1.5">
                  <ChevronRight size={12} aria-hidden />
                  {c.href ? (
                    <Link href={c.href} className="hover:text-fg">{c.label}</Link>
                  ) : (
                    <span aria-current="page" className="text-fg-muted">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <p className="kicker mb-6">{eyebrow}</p>}
        <h1 className="h1 max-w-4xl text-fg">{title}</h1>
        <p className="lead mt-6 max-w-[640px] text-fg-muted">{intro}</p>
        {children && <div className="mt-10 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  center?: boolean;
}) {
  return (
    <div className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className="kicker mb-5">{eyebrow}</p>}
      <h2 className="h2 text-fg">{title}</h2>
      {intro && <p className="lead mt-5 max-w-2xl text-fg-muted">{intro}</p>}
    </div>
  );
}
