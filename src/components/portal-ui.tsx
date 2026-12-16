import Link from "next/link";
import { getService } from "@/content/catalog";
import type { Quote } from "@/lib/data";

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
      {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
    </div>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
      ))}
    </div>
  );
}

export function formatMoney(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function QuoteList({ quotes }: { quotes: Quote[] }) {
  if (quotes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-slate-600">You haven&apos;t requested any quotes yet.</p>
        <Link href="/portal/quote" className="btn-primary mt-4">
          Request your first quote
        </Link>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {quotes.map((q) => (
        <li key={q.id}>
          <Link href={`/portal/quotes/${q.id}`} className="flex items-center justify-between gap-4 p-5 hover:bg-slate-50">
            <div className="min-w-0">
              <p className="font-semibold text-ink">{getService(q.serviceSlug)?.name ?? q.serviceSlug}</p>
              <p className="truncate text-sm text-slate-500">
                Qty {q.quantity} · {q.material || "material TBD"} · {q.createdAt.slice(0, 10)}
              </p>
            </div>
            {q.estimate && (
              <span className="shrink-0 text-sm font-semibold text-ink">
                {formatMoney(q.estimate.unitPriceLow, q.estimate.currency)}–
                {formatMoney(q.estimate.unitPriceHigh, q.estimate.currency)}
                <span className="font-normal text-slate-500"> / unit</span>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
