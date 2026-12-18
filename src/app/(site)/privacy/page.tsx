import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = { title: "Privacy policy" };

// Owner: replace with your real Privacy policy (have it reviewed by a lawyer).
export default function Page() {
  return (
    <>
      <PageHero title="Privacy policy" intro="This page is a placeholder until the final text is ready." crumbs={[{ label: "Privacy policy" }]} />
      <section className="section">
        <div className="container-site max-w-[65ch] text-fg-muted">
          <p>Questions? Contact us using the details in the footer.</p>
        </div>
      </section>
    </>
  );
}
