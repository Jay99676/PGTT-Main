import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { industries, services } from "@/content/catalog";
import { getCategories, getPosts } from "@/lib/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/services", "/process", "/industries", "/ai-tools", "/about", "/case-studies", "/contact", "/start-a-project",
    ...services.map((s) => `/services/${s.slug}`),
    ...industries.map((i) => `/industries/${i.slug}`),
  ];
  const posts = getPosts();
  if (posts.length > 0) {
    paths.push("/insights", ...posts.map((p) => `/insights/${p.slug}`), ...getCategories().map((c) => `/insights/category/${c.slug}`));
  }
  return paths.map((p) => ({ url: new URL(p, site.url).toString() }));
}
