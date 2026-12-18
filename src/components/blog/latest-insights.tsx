import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PostCard } from "@/components/blog/post-card";
import { SectionHeading } from "@/components/layout/page-hero";
import { SpotlightGroup } from "@/components/ui/spotlight";
import { getPosts } from "@/lib/blog";

/** Homepage "Insights" block: the 3 newest posts. Hidden until a post is published. */
export function LatestInsights() {
  const posts = getPosts().slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <section className="section border-t border-line">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow="Insights" title="Notes from our engineers" />
          <Link href="/insights" className="link inline-flex shrink-0 items-center gap-1.5">
            All articles <ArrowRight size={16} aria-hidden className="btn-arrow" />
          </Link>
        </div>
        <SpotlightGroup className="mt-14 grid gap-4 md:grid-cols-3">
          {posts.map((p) => <PostCard key={p.slug} post={p} />)}
        </SpotlightGroup>
      </div>
    </section>
  );
}
