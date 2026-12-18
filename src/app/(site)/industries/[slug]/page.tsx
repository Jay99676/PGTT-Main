import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CallToAction } from "@/components/sections/cta";
import { Icon } from "@/components/ui/icon";
import { PageHero, SectionHeading } from "@/components/layout/page-hero";
import { getIndustry, getService, industries } from "@/content/catalog";

// Every known slug is prerendered by generateStaticParams, so this page is
// served static in production; unknown slugs render notFound(). Opt out of the
// dev-only "instant navigation" check, which flags the awaited params.
export const instant = false;

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/industries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const i = getIndustry(slug);
  return i ? { title: i.name, description: i.blurb } : { title: "Industry" };
}

export default async function IndustryPage({ params }: PageProps<"/industries/[slug]">) {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) notFound();
  const related = industry.services.map(getService).filter((s) => s !== undefined);

  return (
    <>
      <PageHero
        eyebrow="Industries"
        title={industry.name}
        intro={industry.blurb}
        crumbs={[{ href: "/industries", label: "Industries" }, { label: industry.name }]}
      >
        <Link href="/start-a-project" className="btn-primary h-12 px-6">
          Start a project <ArrowRight size={16} aria-hidden className="btn-arrow" />
        </Link>
      </PageHero>

      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="h2 text-fg">Challenges we solve</h2>
            <ul className="mt-6 space-y-3">
              {industry.challenges.map((c) => (
                <li key={c} className="flex gap-3 rounded-xl border border-line p-4 font-medium text-fg">
                  <Check size={20} aria-hidden className="shrink-0 text-accent-400" /> {c}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="h2 text-fg">Example products</h2>
            <ul className="mt-6 space-y-3">
              {industry.examples.map((e) => (
                <li key={e} className="rounded-xl border border-line bg-surface-2 p-4 text-fg">{e}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section border-y border-line bg-surface/40">
        <div className="container-site">
          <SectionHeading eyebrow="Services" title={`How we help ${industry.name.toLowerCase()} companies`} />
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
        </div>
      </section>
      <CallToAction />
    </>
  );
}
