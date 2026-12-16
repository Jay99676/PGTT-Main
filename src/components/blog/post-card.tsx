import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatPostDate, type Post } from "@/lib/blog";

/** Card used on the Insights list and the homepage. Server component. */
export function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  return (
    <Link
      href={`/insights/${post.slug}`}
      className={`card spotlight card-hover group flex h-full flex-col overflow-hidden ${featured ? "lg:flex-row" : ""}`}
    >
      <div className={`relative overflow-hidden border-line bg-surface-2 ${featured ? "aspect-[16/10] border-b lg:aspect-auto lg:w-1/2 lg:border-r lg:border-b-0" : "aspect-[16/10] border-b"}`}>
        {post.coverImage ? (
          <Image src={post.coverImage} alt="" fill sizes={featured ? "(min-width:1024px) 640px, 100vw" : "(min-width:1024px) 400px, 100vw"} className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        ) : (
          <>
            <div aria-hidden className="bg-grid absolute inset-0" />
            <div aria-hidden className="bg-glow absolute inset-0" />
            <span aria-hidden className="absolute bottom-5 left-6 font-mono text-xs tracking-[0.12em] text-fg-subtle uppercase">{post.category}</span>
          </>
        )}
      </div>
      <div className={`flex flex-1 flex-col p-7 ${featured ? "lg:justify-center lg:p-12" : ""}`}>
        <p className="flex flex-wrap items-center gap-x-3 font-mono text-xs tracking-wide text-fg-subtle uppercase">
          <span className="text-accent-400">{post.category}</span>
          <span>{formatPostDate(post.date)}</span>
          <span>{post.readingMinutes} min read</span>
        </p>
        <h3 className={`mt-4 font-medium tracking-[-0.03em] text-fg ${featured ? "text-3xl leading-tight md:text-4xl" : "text-xl leading-snug"}`}>
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-3 text-[15px] text-fg-muted">{post.description}</p>
        <span className="mt-auto flex items-center gap-1.5 pt-6 text-sm font-medium text-fg">
          Read article <ArrowUpRight size={15} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
