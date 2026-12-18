import { ArrowRight, Check, Clock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CallToAction } from "@/components/sections/cta";
import { FaqList } from "@/components/sections/faq";
import { Icon } from "@/components/ui/icon";
import { PageHero, SectionHeading } from "@/components/layout/page-hero";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { faqs, getPhase, getService, getServiceGroup, processPhases, services } from "@/content/catalog";

// Every known slug is prerendered by generateStaticParams, so this page is
// served static in production; unknown slugs render notFound(). Opt out of the
// dev-only "instant navigation" check, which flags the awaited params.
export const instant = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  return s ? { title: s.name, description: s.description } : { title: "Service" };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  const group = getServiceGroup(slug);
  if (!service || !group) notFound();
  const phase = getPhase(service.phase);
  const related = group.services.filter((s) => s.slug !== service.slug);

  return (
    <>
      <PageHero
        eyebrow={`${group.number} / ${group.name}`}
        title={service.name}
        intro={service.description}
        crumbs={[{ href: "/services", label: "Services" }, { label: service.name }]}
      >
        <Link href="/start-a-project" className="btn-primary h-12 px-6">
          Start a project <ArrowRight size={16} aria-hidden className="btn-arrow" />
        </Link>
        <Link href="/contact" className="btn-secondary h-12 px-6">Talk to an engineer</Link>
      </PageHero>

      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="h2 text-fg">What you get</h2>
            <ul className="mt-6 space-y-3">
              {service.deliverables.map((d) => (
                <li key={d} className="flex gap-3 text-[17px] text-fg">
                  <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-accent-500 text-ink">
                    <Check size={13} strokeWidth={2.5} aria-hidden />
                  </span>
                  {d}
                </li>
              ))}
            </ul>

            <h2 className="h2 mt-14 text-fg">How it works</h2>
            <ol className="mt-6 space-y-4">
              {service.steps.map((step, i) => (
                <li key={step} className="flex items-center gap-4 rounded-xl border border-line p-4">
                  <span className="font-mono text-sm font-medium text-accent-400">0{i + 1}</span>
                  <span className="font-medium text-fg">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <aside className="lg:col-span-5">
            <div className="card sticky top-32 p-7">
              <p className="flex items-center gap-2 text-sm text-fg-subtle">
                <Clock size={16} aria-hidden /> Typical duration
              </p>
              <p className="mt-1 text-2xl font-medium tracking-tight text-fg">{service.duration}</p>
              {phase && (
                <>
                  <p className="mt-6 text-sm text-fg-subtle">Where it fits in the process</p>
                  <p className="mt-1 font-medium text-fg">
                    Phase {phase.number}: {phase.name}
                  </p>
                  <p className="mt-1 text-[15px] text-fg-muted">{phase.summary}</p>
                </>
              )}
              <Link href="/start-a-project" className="btn-primary mt-7 w-full">
                Start a project <ArrowRight size={16} aria-hidden className="btn-arrow" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="section border-y border-line bg-surface/40">
        <div className="container-site">
          <SectionHeading eyebrow="The full journey" title="Where this service fits" />
          <div className="mt-14">
            <ProcessTimeline phases={processPhases} highlight={service.phase} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <SectionHeading title={`More in ${group.name}`} />
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {related.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="card card-hover group flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:gap-4 sm:p-6">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-accent-400">
                    <Icon name={s.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-medium tracking-tight text-fg">{s.name}</span>
                    <span className="mt-1 block text-[15px] text-fg-muted">{s.summary}</span>
                  </span>
                  <ArrowRight size={18} aria-hidden className="btn-arrow mt-1 hidden shrink-0 text-fg-subtle group-hover:text-accent-300 sm:block" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-20 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading eyebrow="FAQ" title="Common questions" />
            </div>
            <div className="lg:col-span-8">
              <FaqList items={faqs.slice(0, 4)} />
            </div>
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
