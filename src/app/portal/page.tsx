import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/ui/icon";
import { PageTitle, QuoteList, Skeleton } from "@/components/portal/portal-ui";
import { site } from "@/config/site";
import { aiComingSoon, getService } from "@/content/catalog";
import { listMyProjectRequests, listMyQuotes } from "@/lib/data";

export const metadata: Metadata = { title: "Client portal" };

export default function PortalHome() {
  return (
    <>
      <PageTitle title="Dashboard" subtitle="Your project requests and AI tools in one place." />

      <Link href="/start-a-project" className="bg-blueprint group flex items-center justify-between gap-6 rounded-2xl p-6 text-white md:p-8">
        <span>
          <span className="block font-display text-xl font-semibold">Start a new project</span>
          <span className="mt-1 block text-sm text-white/75">Tell us about a product. An engineer replies within one business day.</span>
        </span>
        <span className="btn-primary shrink-0">
          Start <ArrowRight size={16} aria-hidden className="btn-arrow" />
        </span>
      </Link>

      <h2 className="mt-12 mb-4 font-display text-lg font-semibold text-navy-950">My project requests</h2>
      <Suspense fallback={<Skeleton />}>
        <MyProjects />
      </Suspense>

      <h2 className="mt-12 mb-4 font-display text-lg font-semibold text-navy-950">AI tools</h2>
      {site.features.aiTools ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/portal/quote" className="card card-hover p-6 font-semibold text-navy-950">Instant quote →</Link>
          <Link href="/portal/assistant" className="card card-hover p-6 font-semibold text-navy-950">AI assistant →</Link>
        </div>
      ) : (
        <Link href="/ai-tools" className="card flex gap-4 p-6 hover:border-navy-200">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-950 text-accent-400">
            <Icon name={aiComingSoon.icon} />
          </span>
          <span>
            <span className="flex items-center gap-2 font-semibold text-navy-950">
              {aiComingSoon.title}
              <span className="badge bg-accent-500/15 text-accent-700">Coming soon</span>
            </span>
            <span className="mt-1 block text-sm text-slate-600">{aiComingSoon.summary}</span>
          </span>
        </Link>
      )}

      {site.features.aiTools && (
        <>
          <h2 className="mt-12 mb-4 font-display text-lg font-semibold text-navy-950">Recent AI estimates</h2>
          <Suspense fallback={<Skeleton />}>
            <RecentQuotes />
          </Suspense>
        </>
      )}
    </>
  );
}

const stageLabel: Record<string, string> = { new: "Received", reviewing: "In review", proposal: "Proposal sent", active: "Active" };

async function MyProjects() {
  const projects = await listMyProjectRequests();
  if (projects.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
        No project requests yet. <Link href="/start-a-project" className="link">Start your first project</Link>.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {projects.map((p) => (
        <li key={p.id} className="flex flex-col gap-1 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-navy-950">{p.productName}</p>
            <p className="text-sm text-slate-500">
              {p.category} · {p.services.map((s) => getService(s)?.name ?? s).join(", ") || "Services to be decided"}
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="badge bg-navy-50 text-navy-800">{stageLabel[p.status] ?? p.status}</span>
            <span className="font-mono text-xs text-slate-500">{p.createdAt.slice(0, 10)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

async function RecentQuotes() {
  const quotes = await listMyQuotes();
  return <QuoteList quotes={quotes} />;
}
