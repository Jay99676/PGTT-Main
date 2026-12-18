import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CallToAction } from "@/components/sections/cta";
import { PageHero } from "@/components/layout/page-hero";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { processPhases, services } from "@/content/catalog";

export const metadata: Metadata = {
  title: "How we work",
  description: "Our five-phase product development process, with a client approval gate at the end of every phase.",
};

export default function ProcessPage() {
  return (
    <>
      <PageHero
        eyebrow="How we work"
        title="Five phases. You approve every step."
        intro="Each phase has a fixed scope, cost and set of deliverables. Nothing moves forward until you've reviewed the results and said yes."
        crumbs={[{ label: "How we work" }]}
      >
        <Link href="/start-a-project" className="btn-primary h-12 px-6">
          Start with phase 01 <ArrowRight size={16} aria-hidden className="btn-arrow" />
        </Link>
      </PageHero>

      <section className="section border-y border-line bg-surface/40">
        <div className="container-site">
          <ProcessTimeline phases={processPhases} />
        </div>
      </section>

      <section className="section">
        <div className="container-site space-y-6">
          {processPhases.map((p) => {
            const related = services.filter((s) => s.phase === p.id);
            return (
              <article key={p.id} id={p.id} className="card scroll-mt-28 grid gap-8 p-7 md:p-10 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="font-mono text-sm font-medium text-accent-400">Phase {p.number}</p>
                  <h2 className="h2 mt-2 text-fg">{p.name}</h2>
                  <p className="mt-3 text-fg-muted">{p.summary}</p>
                </div>
                <div className="lg:col-span-4">
                  <h3 className="eyebrow text-fg-subtle">What we do</h3>
                  <ul className="mt-4 space-y-2.5">
                    {p.activities.map((a) => (
                      <li key={a} className="flex gap-2.5 text-[15px] text-fg">
                        <Check size={18} aria-hidden className="mt-0.5 shrink-0 text-accent-400" /> {a}
                      </li>
                    ))}
                  </ul>
                  {related.length > 0 && (
                    <p className="mt-5 text-sm text-fg-subtle">
                      Services:{" "}
                      {related.map((s, i) => (
                        <span key={s.slug}>
                          {i > 0 && ", "}
                          <Link href={`/services/${s.slug}`} className="link font-medium">{s.name}</Link>
                        </span>
                      ))}
                    </p>
                  )}
                </div>
                <div className="lg:col-span-4">
                  <h3 className="eyebrow text-fg-subtle">You receive</h3>
                  <ul className="mt-4 space-y-2.5">
                    {p.deliverables.map((d) => (
                      <li key={d} className="flex gap-2.5 text-[15px] text-fg">
                        <Check size={18} aria-hidden className="mt-0.5 shrink-0 text-accent-400" /> {d}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 rounded-xl border border-accent-400/25 bg-accent-500/10 px-4 py-3 text-[15px] text-fg">
                    <span className="font-medium">Approval gate:</span> {p.gate}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <CallToAction />
    </>
  );
}
