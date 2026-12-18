import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HeroBackdrop } from "@/components/layout/page-hero";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

const next = [
  { when: "Within 1 business day", what: "An engineer reviews your request and replies by email." },
  { when: "Before details", what: "We send an NDA for you to sign, if you asked for one." },
  { when: "Discovery call", what: "A free 30-minute call to understand your product and goals." },
  { when: "Proposal", what: "A phased proposal with scope, timeline and cost for each phase." },
];

export default function ThanksPage() {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop />
      <div className="container-site max-w-3xl py-20">
        <div className="card p-8 md:p-12">
          <CheckCircle2 size={48} aria-hidden className="text-accent-400" />
          <h1 className="h2 mt-6 text-fg">Thanks, we&apos;ve got your request.</h1>
          <p className="lead mt-3 text-fg-muted">Here&apos;s what happens next.</p>
          <ol className="mt-10 space-y-0">
            {next.map((n, i) => (
              <li key={n.when} className="relative flex gap-5 pb-8 last:pb-0">
                {i < next.length - 1 && <span aria-hidden className="absolute top-9 bottom-0 left-[17px] w-0.5 bg-line-strong" />}
                <span className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full border border-line-strong bg-surface font-mono text-sm text-fg">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium text-fg">{n.when}</p>
                  <p className="text-fg-muted">{n.what}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-8">
            <Link href="/process" className="btn-secondary">See our process</Link>
            <Link href="/" className="btn px-0 text-accent-400 hover:underline">Back to home</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
