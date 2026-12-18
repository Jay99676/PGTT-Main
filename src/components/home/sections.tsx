import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { SpotlightGroup } from "@/components/ui/spotlight";
import { WaitlistForm } from "@/components/forms/waitlist-form";
import { site } from "@/config/site";
import { aiComingSoon, caseStudies, industries, serviceGroups, whyUs } from "@/content/catalog";

/** Stats + certifications. Renders only the values the owner has filled in. */
export function ProofStrip() {
  const stats = site.stats.filter((s) => s.value);
  // One lonely number looks weak: show the strip once there are 2+ stats or any certification.
  if (stats.length < 2 && site.certifications.length === 0) return null;
  return (
    <section className="border-b border-line">
      <div className="container-site flex flex-col gap-10 py-14 md:flex-row md:items-center md:justify-between">
        {stats.length > 0 && (
          <dl className="grid grid-cols-2 gap-10 sm:flex sm:gap-16">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-sm text-fg-subtle">{s.label}</dt>
                <dd className="text-5xl font-medium tracking-[-0.04em] text-fg">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {site.certifications.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {site.certifications.map((c) => (
              <li key={c} className="badge border border-line-strong text-fg-muted">{c}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Client names as plain text in a slow marquee (no copied logos without permission). */
export function ClientsStrip() {
  if (site.clients.length === 0) return null;
  // Repeat the list so one copy fills the width; the second copy makes the loop seamless.
  const row = Array.from({ length: Math.max(2, Math.ceil(8 / site.clients.length)) }, () => site.clients).flat();
  return (
    <section className="border-y border-line py-10">
      <div className="container-site flex flex-col gap-6 md:flex-row md:items-center md:gap-12">
        <p className="eyebrow shrink-0 text-fg-subtle">Trusted by</p>
        <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <ul className="sr-only">
            {site.clients.map((c) => <li key={c}>{c}</li>)}
          </ul>
          <div aria-hidden className="flex w-max animate-marquee motion-reduce:animate-none">
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex shrink-0 items-center">
                {row.map((c, i) => (
                  <li key={`${c}-${i}`} className="flex items-center px-8 text-2xl font-medium tracking-[-0.03em] whitespace-nowrap text-fg-muted md:text-3xl">
                    {c}
                    <span className="ml-16 size-1 rounded-full bg-fg-subtle/60" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServicesGrid() {
  return (
    <section className="section">
      <div className="container-site">
        <Reveal>
          <SectionHeading
            eyebrow="01 — What we do"
            title="Everything between your idea and the factory floor."
            intro="Join at any stage. Most clients start with design; others bring a prototype and need it made."
          />
        </Reveal>
        <SpotlightGroup className="mt-16 grid gap-4 lg:grid-cols-3">
          {serviceGroups.map((g, i) => (
            <Reveal key={g.id} delay={i * 90} as="article" className="card spotlight card-hover flex flex-col p-8">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl border border-line bg-surface-2 text-accent-400">
                  <Icon name={g.icon} size={22} />
                </span>
                <span className="font-mono text-sm text-fg-subtle">{g.number}</span>
              </div>
              <h3 className="mt-10 text-[28px] leading-tight font-medium tracking-[-0.03em] text-fg">{g.name}</h3>
              <p className="mt-3 text-[15px] text-fg-muted">{g.summary}</p>
              <ul className="mt-8 flex-1 border-t border-line">
                {g.services.map((s) => (
                  <li key={s.slug} className="border-b border-line last:border-b-0">
                    <Link
                      href={`/services/${s.slug}`}
                      className="group flex items-center justify-between py-3.5 text-[15px] text-fg transition-colors hover:text-accent-300"
                    >
                      {s.name}
                      <ArrowUpRight size={16} aria-hidden className="text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </SpotlightGroup>
        <Link href="/services" className="link mt-10 inline-flex items-center gap-1.5">
          Explore all services <ArrowRight size={16} aria-hidden className="btn-arrow" />
        </Link>
      </div>
    </section>
  );
}

export function AiTeaser() {
  return (
    <section className="section border-y border-line">
      <div className="container-site">
        <Reveal className="relative overflow-hidden rounded-[28px] border border-line bg-surface p-8 md:p-14">
          <div aria-hidden className="bg-glow pointer-events-none absolute inset-0 opacity-80" />
          <div aria-hidden className="bg-grid pointer-events-none absolute inset-0" />
          <div className="relative flex flex-col items-start gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <span className="badge border border-accent-400/30 text-accent-400">
                <Icon name={aiComingSoon.icon} size={13} /> Coming soon
              </span>
              <h2 className="h2 mt-6 text-fg">{aiComingSoon.title}</h2>
              <p className="lead mt-4 text-fg-muted">{aiComingSoon.summary}</p>
            </div>
            <div className="w-full max-w-md">
              <WaitlistForm tool="ai-tools" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function IndustriesGrid() {
  return (
    <SpotlightGroup>
      <ul className="grid gap-px overflow-hidden rounded-[24px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {industries.map((ind) => (
          <li key={ind.slug} className="bg-bg">
            <Link href={`/industries/${ind.slug}`} className="spotlight group flex h-full flex-col p-8 transition-colors hover:bg-surface">
              <span className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl border border-line text-fg-muted transition-colors group-hover:text-accent-400">
                  <Icon name={ind.icon} />
                </span>
                <ArrowUpRight size={18} aria-hidden className="text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-300" />
              </span>
              <span className="mt-12 block text-xl font-medium tracking-[-0.02em] text-fg">{ind.name}</span>
              <span className="mt-2 block text-[15px] text-fg-muted">{ind.blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </SpotlightGroup>
  );
}

export function WhyUs() {
  return (
    <div className="grid gap-px overflow-hidden rounded-[24px] border border-line bg-line sm:grid-cols-2">
      {whyUs.map((w, i) => (
        <Reveal key={w.title} delay={i * 80} className="bg-bg p-8 md:p-10">
          <div className="flex items-center gap-3 text-accent-400">
            <Icon name={w.icon} size={20} />
            <span className="font-mono text-xs text-fg-subtle">0{i + 1}</span>
          </div>
          <h3 className="mt-8 text-2xl leading-tight font-medium tracking-[-0.03em] text-fg">{w.title}</h3>
          <p className="mt-3 text-fg-muted">{w.body}</p>
        </Reveal>
      ))}
    </div>
  );
}

export function CaseStudies() {
  if (caseStudies.length === 0) return null;
  return (
    <section className="section border-t border-line">
      <div className="container-site">
        <SectionHeading eyebrow="Case studies" title="Products we've helped bring to life" />
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {caseStudies.slice(0, 3).map((c) => (
            <article key={c.title} className="card card-hover overflow-hidden">
              <div className="relative aspect-[16/10] border-b border-line bg-surface-2">
                <div aria-hidden className="bg-grid absolute inset-0" />
              </div>
              <div className="p-7">
                <span className="badge border border-line-strong text-fg-muted">{c.industry}</span>
                <h3 className="h3 mt-4 text-fg">{c.title}</h3>
                <p className="mt-2 text-[15px] text-fg-muted">{c.result}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
