import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CallToAction } from "@/components/sections/cta";
import { Icon } from "@/components/ui/icon";
import { PageHero } from "@/components/layout/page-hero";
import { serviceGroups } from "@/content/catalog";

export const metadata: Metadata = {
  title: "Services",
  description: "Product design, engineering, prototyping, testing and manufacturing setup under one roof.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Everything between your idea and the factory floor"
        intro="Nine services in three groups. Use one, or let us take your product the whole way from sketch to production."
        crumbs={[{ label: "Services" }]}
      />
      {serviceGroups.map((g, i) => (
        <section key={g.id} id={g.id} className={`section scroll-mt-28 ${i ? "border-t border-line" : ""}`}>
          <div className="container-site grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="grid size-12 place-items-center rounded-xl border border-line bg-surface-2 text-accent-400">
                <Icon name={g.icon} size={22} />
              </span>
              <p className="eyebrow mt-6 text-accent-400">{g.number} / {g.name}</p>
              <h2 className="h2 mt-3 text-fg">{g.name}</h2>
              <p className="lead mt-3 text-fg-muted">{g.summary}</p>
            </div>
            <ul className="grid gap-4 lg:col-span-8">
              {g.services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="card card-hover group flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-accent-400">
                      <Icon name={s.icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-medium tracking-tight text-fg">{s.name}</span>
                      <span className="mt-1 block text-[15px] text-fg-muted">{s.description}</span>
                      <span className="mt-3 block font-mono text-xs text-fg-subtle">Typical duration: {s.duration}</span>
                    </span>
                    <ArrowRight size={18} aria-hidden className="btn-arrow mt-1 hidden shrink-0 text-fg-subtle group-hover:text-accent-300 sm:block" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <CallToAction />
    </>
  );
}
