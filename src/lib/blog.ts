import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

// Blog ("Insights") posts are Markdown files in /content/blog. To add one, copy
// content/blog/_template.md, rename it to the post's URL (e.g. my-post.md) and
// set `draft: false`. Files starting with "_" and drafts are never published.

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

const Frontmatter = z.object({
  title: z.string().min(3).max(160),
  description: z.string().min(10).max(300),
  date: z.coerce.date(),
  author: z.string().min(2).max(80),
  authorRole: z.string().max(80).optional(),
  category: z.string().min(2).max(40),
  // Images must live in public/blog/ (no hot-linking other sites).
  coverImage: z.string().regex(/^\/blog\/[\w\-./]+$/).optional(),
  draft: z.boolean().default(false),
});

export type Post = z.infer<typeof Frontmatter> & {
  slug: string;
  body: string;
  readingMinutes: number;
  categorySlug: string;
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const toCategorySlug = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function loadAll(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const posts: Post[] = [];
  for (const file of fs.readdirSync(BLOG_DIR)) {
    if (!file.endsWith(".md") || file.startsWith("_")) continue;
    const slug = file.slice(0, -3);
    if (!SLUG.test(slug)) {
      console.error(`[blog] Skipping ${file}: file names must be lowercase words joined by hyphens.`);
      continue;
    }
    const { data, content } = matter(fs.readFileSync(path.join(BLOG_DIR, file), "utf8"));
    const parsed = Frontmatter.safeParse(data);
    if (!parsed.success) {
      console.error(`[blog] Skipping ${file}: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
      continue;
    }
    const words = content.trim().split(/\s+/).length;
    posts.push({
      ...parsed.data,
      slug,
      body: content,
      readingMinutes: Math.max(1, Math.round(words / 220)),
      categorySlug: toCategorySlug(parsed.data.category),
    });
  }
  return posts.sort((a, b) => b.date.getTime() - a.date.getTime());
}

/** Published posts, newest first. */
export function getPosts(): Post[] {
  return loadAll().filter((p) => !p.draft);
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

export function getCategories(): { slug: string; name: string; count: number }[] {
  const map = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of getPosts()) {
    const c = map.get(p.categorySlug) ?? { slug: p.categorySlug, name: p.category, count: 0 };
    c.count++;
    map.set(p.categorySlug, c);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

export const formatPostDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
