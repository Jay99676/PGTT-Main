import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTitle, Skeleton } from "@/components/portal/portal-ui";
import { QuoteForm } from "@/components/forms/quote-form";
import { site } from "@/config/site";
import { services } from "@/content/catalog";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "New quote" };

export default function NewQuotePage({ searchParams }: PageProps<"/portal/quote">) {
  if (!site.features.aiTools) notFound(); // AI tools are "coming soon": see src/config/site.ts
  return (
    <>
      <PageTitle
        title="Instant quote"
        subtitle="Tell us about your part. Our AI estimator gives you a price range in about a minute, and our engineers then confirm it."
      />
      <Suspense fallback={<Skeleton lines={4} />}>
        <SignedInForm searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SignedInForm({ searchParams }: { searchParams: PageProps<"/portal/quote">["searchParams"] }) {
  await getCurrentUser(); // redirects to /login when signed out
  const { service } = await searchParams;
  const options = services.map((s) => ({ slug: s.slug, name: s.name, materials: [] as string[] }));
  return <QuoteForm services={options} defaultService={typeof service === "string" ? service : undefined} />;
}
