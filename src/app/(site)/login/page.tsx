import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/forms/auth-forms";
import { safeNext } from "@/lib/auth";
import { HeroBackdrop } from "@/components/layout/page-hero";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop /><div className="mx-auto max-w-md px-5 py-16 md:py-24">
      <h1 className="h2 text-fg">Client log in</h1>
      <p className="mt-2 text-fg-muted">Track your project requests and access our AI tools.</p>
      <div className="card mt-8 p-6 md:p-8">
        <Suspense fallback={<LoginForm />}>
          <WithNext searchParams={searchParams} />
        </Suspense>
      </div>
    </div></section>
  );
}

// Keeps ?next=… (e.g. /admin/requests) so the user returns there afterwards.
async function WithNext({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? safeNext(next) : undefined} />;
}
