import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/blog/markdown";
import { PostCard } from "@/components/blog/post-card";
import { CallToAction } from "@/components/sections/cta";
import { HeroBackdrop } from "@/components/layout/page-hero";
import { site } from "@/config/site";
import { formatPostDate, getPost, getPosts } from "@/lib/blog";

export const instant = false;

// Cache Components needs at least one param: use a placeholder while there are no posts.
export function generateStaticParams() {
  const posts = getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__none" }];
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Insights" };
  return {
    title: post.title,
    description: post.description,
    authors: [{ name: post.author }],
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date.toISOString(),
      authors: [post.author],
      ...(post.coverImage ? { images: [post.coverImage] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const more = getPosts().filter((p) => p.slug !== post.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date.toISOString(),
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: site.name, logo: new URL(site.logo, site.url).toString() },
    mainEntityOfPage: new URL(`/insights/${post.slug}`, site.url).toString(),
    ...(post.coverImage ? { image: new URL(post.coverImage, site.url).toString() } : {}),
  };

  return (
    <>
      <article>
        <header className="relative isolate overflow-hidden border-b border-line">
          <HeroBackdrop />
          <div className="container-site max-w-4xl pt-16 pb-16 md:pt-24 md:pb-20">
            <Link href="/insights" className="inline-flex items-center gap-2 font-mono text-xs tracking-wide text-fg-subtle uppercase hover:text-fg">
              <ArrowLeft size={14} aria-hidden /> All insights
            </Link>
            <p className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tracking-wide text-fg-subtle uppercase">
              <Link href={`/insights/category/${post.categorySlug}`} className="text-accent-400 hover:text-accent-300">{post.category}</Link>
              <time dateTime={post.date.toISOString()}>{formatPostDate(post.date)}</time>
              <span>{post.readingMinutes} min read</span>
            </p>
            <h1 className="h1 mt-6 text-fg">{post.title}</h1>
            <p className="lead mt-6 text-fg-muted">{post.description}</p>
            <AuthorLine name={post.author} role={post.authorRole} />
          </div>
        </header>

        {post.coverImage && (
          <div className="container-site max-w-5xl pt-12">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[24px] border border-line">
              <Image src={post.coverImage} alt="" fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
            </div>
          </div>
        )}

        <div className="container-site max-w-[760px] py-16 md:py-24">
          <Markdown source={post.body} />
          <div className="mt-20 border-t border-line pt-10">
            <AuthorLine name={post.author} role={post.authorRole} />
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className="section border-t border-line">
          <div className="container-site">
            <h2 className="h2 text-fg">More insights</h2>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {more.map((p) => <PostCard key={p.slug} post={p} />)}
            </div>
          </div>
        </section>
      )}

      <CallToAction />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}

function AuthorLine({ name, role }: { name: string; role?: string }) {
  return (
    <div className="mt-10 flex items-center gap-3">
      <span className="grid size-11 place-items-center rounded-full border border-line-strong bg-surface-2 text-sm font-medium text-fg">
        {name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("")}
      </span>
      <span>
        <span className="block font-medium text-fg">{name}</span>
        <span className="block text-sm text-fg-subtle">{role ? `${role}, ${site.name}` : site.name}</span>
      </span>
    </div>
  );
}
