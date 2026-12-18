import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/layout/logo";
import { getService } from "@/content/catalog";
import { projectStages } from "@/content/project-form";
import { adminListProjectRequests, adminListWaitlist, requireAdmin } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Requests (admin)", robots: { index: false, follow: false } };

// Owner-only. Access = logged in with an email listed in ADMIN_EMAILS (.env.local).
export default function AdminRequestsPage() {
  return (
    <div className="min-h-screen bg-navy-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container-site flex h-16 items-center justify-between">
          <Logo />
          <Link href="/portal" className="text-sm font-medium text-slate-600 hover:text-navy-950">Portal →</Link>
        </div>
      </header>
      <main id="main" className="container-site py-10">
        <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
          <AdminContent />
        </Suspense>
      </main>
    </div>
  );
}

const stage = (v: string) => projectStages.find((s) => s.value === v)?.label ?? v;

async function AdminContent() {
  const user = await getCurrentUser("/admin/requests"); // signed out → login, then back here
  if (!(await requireAdmin())) {
    // In production, don't reveal the page exists. In development, explain how to get access.
    if (process.env.NODE_ENV === "production") notFound();
    return <NotAdminHelp email={user.email} />;
  }
  const [projects, waitlist] = await Promise.all([adminListProjectRequests(), adminListWaitlist()]);
  if (!projects || !waitlist) notFound();

  return (
    <>
      <h1 className="h2 text-navy-950">Project requests <span className="text-slate-400">({projects.length})</span></h1>
      <div className="mt-6 space-y-4">
        {projects.length === 0 && <p className="text-slate-600">No requests yet.</p>}
        {projects.map((p) => (
          <article key={p.id} className="card p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-navy-950">{p.productName}</h2>
              <span className="font-mono text-xs text-slate-500">{p.createdAt} UTC</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {p.category} · {stage(p.stage)} · {p.timeline ?? "No timeline"} · {p.budget ?? "No budget given"}
              {p.quantity && ` · Qty: ${p.quantity}`}
            </p>
            <p className="mt-4 whitespace-pre-wrap text-[15px] text-navy-950">{p.description}</p>
            {p.services.length > 0 && (
              <p className="mt-3 text-sm text-slate-600">Services: {p.services.map((s) => getService(s)?.name ?? s).join(", ")}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-slate-200 pt-4 text-sm">
              <span className="font-semibold text-navy-950">{p.name}{p.company && `, ${p.company}`}</span>
              <a href={`mailto:${p.email}`} className="link">{p.email}</a>
              {p.phone && <span>{p.phone}</span>}
              {p.nda && <span className="badge bg-accent-500/15 text-accent-700">NDA requested</span>}
              {p.referenceLink && (
                <a href={p.referenceLink} rel="noopener noreferrer nofollow" target="_blank" className="link break-all">
                  Reference link
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      <h2 className="h3 mt-16 text-navy-950">AI tools waitlist <span className="text-slate-400">({waitlist.length})</span></h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-navy-50 text-navy-950">
            <tr><th className="p-3">Email</th><th className="p-3">Tool</th><th className="p-3">Company</th><th className="p-3">Joined</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {waitlist.map((w) => (
              <tr key={`${w.email}-${w.tool}`}>
                <td className="p-3">{w.email}</td><td className="p-3">{w.tool}</td>
                <td className="p-3">{w.company ?? "—"}</td><td className="p-3 font-mono text-xs">{w.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function NotAdminHelp({ email }: { email: string }) {
  return (
    <div className="card max-w-2xl p-8">
      <h1 className="h3 text-navy-950">You&apos;re logged in, but not as an admin</h1>
      <p className="mt-3 text-slate-600">
        You&apos;re signed in as <strong className="text-navy-950">{email}</strong>, which isn&apos;t on the admin list.
      </p>
      <ol className="mt-5 list-decimal space-y-2 pl-5 text-[15px] text-slate-700">
        <li>Open the file <code className="rounded bg-navy-50 px-1.5">.env.local</code> in the <code className="rounded bg-navy-50 px-1.5">client-platform</code> folder (create it if it doesn&apos;t exist).</li>
        <li>Add the line <code className="rounded bg-navy-50 px-1.5">ADMIN_EMAILS={email}</code> and save.</li>
        <li>Restart the site, then reload this page.</li>
      </ol>
      <p className="mt-5 text-xs text-slate-500">This help only appears during development. On the live site, non-admins just see &ldquo;page not found&rdquo;.</p>
    </div>
  );
}
