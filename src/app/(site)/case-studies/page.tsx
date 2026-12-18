import type { Metadata } from "next";
import { CallToAction } from "@/components/sections/cta";
import { CaseStudies } from "@/components/home/sections";
import { PageHero } from "@/components/layout/page-hero";
import { caseStudies } from "@/content/catalog";

export const metadata: Metadata = { title: "Case studies" };

export default function CaseStudiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Case studies"
        title="Products we've helped bring to life"
        intro="Most of our work is under NDA. Here are projects our clients have allowed us to share."
        crumbs={[{ label: "Case studies" }]}
      />
      {caseStudies.length > 0 ? (
        <CaseStudies />
      ) : (
        <section className="section">
          <div className="container-site max-w-2xl text-center">
            <h2 className="h3 text-fg">Case studies are on their way</h2>
            <p className="mt-3 text-fg-muted">
              We&apos;re preparing write-ups of recent projects. Ask us for examples relevant to your product on a discovery call.
            </p>
          </div>
        </section>
      )}
      <CallToAction />
    </>
  );
}
