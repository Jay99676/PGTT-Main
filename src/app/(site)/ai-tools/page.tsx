import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { HeroBackdrop } from "@/components/layout/page-hero";
import { WaitlistForm } from "@/components/forms/waitlist-form";
import { aiComingSoon } from "@/content/catalog";

export const metadata: Metadata = { title: "AI tools (coming soon)", description: aiComingSoon.summary };

// Deliberately general: the owner hasn't decided which AI tools to build yet.
export default function AiToolsPage() {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop />
      <div className="container-site flex min-h-[75vh] flex-col items-center justify-center py-24 text-center">
        <span className="grid size-16 place-items-center rounded-2xl border border-accent-400/30 bg-surface text-accent-400 shadow-[0_0_60px_rgb(var(--glow-deep)/0.35)]">
          <Icon name={aiComingSoon.icon} size={28} />
        </span>
        <span className="badge mt-10 border border-accent-400/30 text-accent-400">Coming soon</span>
        <h1 className="h1 mt-6 max-w-4xl text-fg">{aiComingSoon.title}</h1>
        <p className="lead mt-6 max-w-[560px] text-fg-muted">{aiComingSoon.summary}</p>
        <div className="mt-12 w-full max-w-xl text-left">
          <WaitlistForm tool="ai-tools" withCompany />
        </div>
        <p className="mt-12 text-sm text-fg-muted">
          Have a product to develop today?{" "}
          <Link href="/start-a-project" className="link">
            Start a project with our engineers <ArrowRight size={14} aria-hidden className="inline" />
          </Link>
        </p>
      </div>
    </section>
  );
}
