import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getPosts } from "@/lib/blog";

// The public site uses the dark premium theme; the portal and admin stay light.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  const hasInsights = getPosts().length > 0;
  return (
    <div className="theme-light flex min-h-full flex-1 flex-col bg-bg text-fg-muted">
      <SiteHeader hasInsights={hasInsights} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter hasInsights={hasInsights} />
    </div>
  );
}
