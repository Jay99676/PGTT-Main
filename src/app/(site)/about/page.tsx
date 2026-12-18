import type { Metadata } from "next";
import { CallToAction } from "@/components/sections/cta";
import { WhyUs } from "@/components/home/sections";
import { Testimonials } from "@/components/home/testimonials";
import { PageHero, SectionHeading } from "@/components/layout/page-hero";
import { site } from "@/config/site";
import { testimonials } from "@/content/catalog";

export const metadata: Metadata = { title: "About us", description: site.description };

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Engineers who get products made"
        intro={`${site.name} helps companies turn product ideas into designs, prototypes and production-ready manufacturing. We sit between your idea and the factory.`}
        crumbs={[{ label: "About us" }]}
      />
      <section className="section">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Our approach" title="Designed for manufacturing from the first sketch" />
          </div>
          <div className="space-y-5 text-[17px] text-fg-muted lg:col-span-7">
            <p>
              Many good products fail between the prototype and the factory: designs that can&apos;t be made at the right cost,
              suppliers that don&apos;t deliver, or tests that come too late. We exist to close that gap.
            </p>
            <p>
              One team of designers and engineers takes your product through every phase, from concept and CAD to
              prototypes, testing, supplier selection and pilot production. You approve each phase before the next one starts.
            </p>
            {/* Owner: replace with your story, team size, facility and certifications. */}
          </div>
        </div>
      </section>
      <section className="section border-y border-line bg-surface/40">
        <div className="container-site">
          <SectionHeading eyebrow="What we stand for" title="How we work with clients" />
          <div className="mt-12">
            <WhyUs />
          </div>
        </div>
      </section>
      <Testimonials items={testimonials} />
      <CallToAction />
    </>
  );
}
