import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { LatestInsights } from "@/components/blog/latest-insights";
import { CallToAction } from "@/components/sections/cta";
import { FaqList } from "@/components/sections/faq";
import { Hero } from "@/components/home/hero";
import { AiTeaser, CaseStudies, ClientsStrip, IndustriesGrid, ProofStrip, ServicesGrid, WhyUs } from "@/components/home/sections";
import { Testimonials } from "@/components/home/testimonials";
import { SectionHeading } from "@/components/layout/page-hero";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { Reveal } from "@/components/ui/reveal";
import { faqs, processPhases, testimonials } from "@/content/catalog";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ClientsStrip />
      <ProofStrip />
      <ServicesGrid />

      <section className="section border-t border-line bg-surface/40">
        <div className="container-site">
          <Reveal>
            <SectionHeading
              eyebrow="02 — How we work"
              title="From idea to production in five clear phases."
              intro="You see the scope and cost of each phase, and approve it before we start."
            />
          </Reveal>
          <div className="mt-16">
            <ProcessTimeline phases={processPhases} />
          </div>
          <Link href="/process" className="link mt-14 inline-flex items-center gap-1.5">
            See each phase in detail <ArrowRight size={16} aria-hidden className="btn-arrow" />
          </Link>
        </div>
      </section>

      <section className="section border-t border-line">
        <div className="container-site">
          <Reveal>
            <SectionHeading eyebrow="03 — Industries" title="Built for the products you make." />
          </Reveal>
          <div className="mt-16">
            <IndustriesGrid />
          </div>
        </div>
      </section>

      <section className="section border-t border-line">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <SectionHeading
              eyebrow="04 — Why Prism"
              title="A partner, not a hand-off."
              intro="Your product stays with one team that cares how it gets made."
            />
          </Reveal>
          <div className="lg:col-span-8">
            <WhyUs />
          </div>
        </div>
      </section>

      <Testimonials items={testimonials} />
      <CaseStudies />
      <AiTeaser />
      <LatestInsights />

      <section className="section">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="FAQ" title="Questions clients ask first." />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={faqs} />
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
