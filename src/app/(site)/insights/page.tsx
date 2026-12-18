import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryChips } from "@/components/blog/category-chips";
import { PostCard } from "@/components/blog/post-card";
import { CallToAction } from "@/components/sections/cta";
import { PageHero } from "@/components/layout/page-hero";
import { SpotlightGroup } from "@/components/ui/spotlight";
import { getCategories, getPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Insights",
  description: "Articles from our engineers on product design, prototyping and manufacturing.",
};

export default function InsightsPage() {
  const posts = getPosts();
  // Hidden until the first post is published.
  if (posts.length === 0) notFound();
  const [featured, ...rest] = posts;

  return (
    <>
      <PageHero
        eyebrow="Insights"
        title="Notes from our engineers"
        intro="Practical writing on product design, prototyping and getting products manufactured."
        crumbs={[{ label: "Insights" }]}
      />
      <section className="section">
        <div className="container-site">
          <CategoryChips categories={getCategories()} />
          <SpotlightGroup className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="md:col-span-2 lg:col-span-3">
              <PostCard post={featured} featured />
            </div>
            {rest.map((p) => <PostCard key={p.slug} post={p} />)}
          </SpotlightGroup>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
