import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatMoney, PageTitle, Skeleton } from "@/components/portal/portal-ui";
import { site } from "@/config/site";
import { getService } from "@/content/catalog";
import { getMyQuote } from "@/lib/data";

export const metadata: Metadata = { title: "Quote estimate" };

export default function QuotePage({ params }: PageProps<"/portal/quotes/[id]">) {
  if (!site.features.aiTools) notFound(); // AI tools are "coming soon": see src/config/site.ts
  return (
    <Suspense fallback={<Skeleton lines={4} />}>
      <QuoteDetail params={params} />
    </Suspense>
  );
}

async function QuoteDetail({ params }: { params: PageProps<"/portal/quotes/[id]">["params"] }) {
  const { id } = await params;
  const quote = await getMyQuote(id);
  if (!quote) notFound();
  const e = quote.estimate;
  const service = getService(quote.serviceSlug);

  return (
    <div className="max-w-4xl">
      <Link href="/portal" className="text-sm font-medium text-brand-600">
        ← Back to dashboard
      </Link>
      <div className="mt-4">
        <PageTitle
          title={`${service?.name ?? quote.serviceSlug} · qty ${quote.quantity}`}
          subtitle={`Requested ${quote.createdAt.slice(0, 10)} · Status: awaiting engineer review`}
        />
      </div>

      {e ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Unit price (estimate)"
              value={`${formatMoney(e.unitPriceLow, e.currency)} – ${formatMoney(e.unitPriceHigh, e.currency)}`}
            />
            <Stat label="One-time tooling / setup" value={e.toolingCost ? formatMoney(e.toolingCost, e.currency) : "None"} />
            <Stat label="Lead time" value={e.leadTime} />
          </div>

          <Card title="Summary">
            <p className="text-slate-700">{e.summary}</p>
            <p className="mt-3 text-sm text-slate-500">
              Recommended: {getService(e.recommendedService)?.name ?? e.recommendedService} · {e.recommendedMaterial}
            </p>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <ListCard title="Design tips to reduce cost" items={e.designTips} />
            <ListCard title="Assumptions" items={e.assumptions} />
          </div>
          <ListCard title="Information our engineers still need" items={e.questionsForClient} />
        </div>
      ) : (
        <Card title="Estimate">
          <p className="text-slate-600">No automatic estimate is available. Our team will contact you.</p>
        </Card>
      )}

      <Card title="Your request" className="mt-6">
        <p className="text-sm text-slate-500">Material: {quote.material || "not specified"}</p>
        <p className="mt-2 whitespace-pre-wrap text-slate-700">{quote.details}</p>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-ink">{value}</p>
    </div>
  );
}

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-6 ${className}`}>
      <h2 className="mb-3 font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function ListCard({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <Card title={title}>
      <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Card>
  );
}
