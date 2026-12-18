import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryChips } from "@/components/blog/category-chips";
import { PostCard } from "@/components/blog/post-card";
import { CallToAction } from "@/components/sections/cta";
import { PageHero } from "@/components/layout/page-hero";
import { SpotlightGroup } from "@/components/ui/spotlight";
import { getCategories, getPosts } from "@/lib/blog";

export const instant = false;

// Cache Components needs at least one param: use a placeholder while there are no posts.
export function generateStaticParams() {
  const cats = getCategories();
  return cats.length ? cats.map((c) => ({ category: c.slug })) : [{ category: "__none" }];
}

export async function generateMetadata({ params }: PageProps<"/insights/category/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = getCategories().find((x) => x.slug === category);
  return { title: c ? `${c.name} · Insights` : "Insights" };
}

export default async function CategoryPage({ params }: PageProps<"/insights/category/[category]">) {
  const { category } = await params;
  const categories = getCategories();
  const current = categories.find((c) => c.slug === category);
  if (!current) notFound();
  const posts = getPosts().filter((p) => p.categorySlug === category);

  return (
    <>
      <PageHero
        eyebrow="Insights"
        title={current.name}
        intro={`${posts.length} article${posts.length === 1 ? "" : "s"} from our engineers.`}
        crumbs={[{ href: "/insights", label: "Insights" }, { label: current.name }]}
      />
      <section className="section">
        <div className="container-site">
          <CategoryChips categories={categories} active={category} />
          <SpotlightGroup className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.slug} post={p} />)}
          </SpotlightGroup>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
