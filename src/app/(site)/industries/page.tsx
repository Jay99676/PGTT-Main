import type { Metadata } from "next";
import { CallToAction } from "@/components/sections/cta";
import { IndustriesGrid } from "@/components/home/sections";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Industries",
  description: "Product development and manufacturing setup for consumer, industrial, medical, automotive, electronics and energy products.",
};

export default function IndustriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Industries"
        title="Built for the products you make"
        intro="Our process works for most physical products. These are the industries we know best."
        crumbs={[{ label: "Industries" }]}
      />
      <section className="section">
        <div className="container-site">
          <IndustriesGrid />
        </div>
      </section>
      <CallToAction title="Don't see your industry?" body="Tell us about your product. If we're not the right fit, we'll say so." />
    </>
  );
}
