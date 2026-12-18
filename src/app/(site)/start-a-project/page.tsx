import { Clock, Lock, MessageSquare } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectForm } from "@/components/forms/project-form";
import { site } from "@/config/site";
import { serviceGroups } from "@/content/catalog";
import { getOptionalUser } from "@/lib/auth";
import { HeroBackdrop } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Start a project",
  description: "Tell us about your product idea. An engineer replies within one business day.",
};

const serviceOptions = serviceGroups.flatMap((g) =>
  g.services.map((s) => ({ slug: s.slug, name: s.name, group: g.name })),
);

const promises = [
  { icon: Clock, title: "Reply within 1 business day", body: "From an engineer, not a salesperson." },
  { icon: Lock, title: "NDA before details", body: "Share only what you're comfortable with until it's signed." },
  { icon: MessageSquare, title: "Free discovery call", body: "We'll scope the first phase together. No obligation." },
];

export default function StartProjectPage() {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop />
      <div className="container-site grid gap-12 py-14 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow text-accent-400">Start a project</p>
          <h1 className="h2 mt-3 text-fg">Tell us about your product</h1>
          <p className="mt-4 text-fg-muted">Three short steps, about 3 minutes. The more you tell us, the more useful our first reply will be.</p>
          <ul className="mt-10 space-y-6">
            {promises.map((p) => (
              <li key={p.title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface text-accent-400">
                  <p.icon size={20} aria-hidden />
                </span>
                <span>
                  <span className="block font-medium text-fg">{p.title}</span>
                  <span className="text-[15px] text-fg-muted">{p.body}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-sm text-fg-muted">
            Prefer email? <a href={`mailto:${site.contact.email}`} className="link">{site.contact.email}</a>
          </p>
        </div>
        <div className="lg:col-span-8">
          <Suspense fallback={<ProjectForm services={serviceOptions} />}>
            <PrefilledForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function PrefilledForm() {
  const user = await getOptionalUser();
  const prefill = user ? { name: user.name, email: user.email, company: user.company ?? undefined } : undefined;
  return <ProjectForm services={serviceOptions} prefill={prefill} />;
}
