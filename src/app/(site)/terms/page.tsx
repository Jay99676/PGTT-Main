import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description: `The terms for using the ${site.name} website.`,
};

// DRAFT (December 2026). Have it reviewed by a lawyer before launch, in
// particular the "Governing law" section (which courts handle disputes).
const LAST_UPDATED = "18 December 2026";

export default function Page() {
  const { email } = site.contact;
  return (
    <>
      <PageHero title="Terms of use" intro={`Last updated ${LAST_UPDATED}`} crumbs={[{ label: "Terms of use" }]} />
      <section className="section">
        <div className="container-site article max-w-[70ch] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          <p>
            These terms apply to your use of this website, run by {site.name}. By using the site you agree to them. If
            you don&apos;t agree, please don&apos;t use the site.
          </p>

          <h2>Information on this site</h2>
          <p>
            The content of this site describes our services in general terms. It isn&apos;t an offer or a quotation.
            Scope, timelines and prices for any project are agreed only in a written proposal or contract signed by both
            sides, and those documents take priority over anything on this site.
          </p>

          <h2>Sending us a project request</h2>
          <ul>
            <li>Sending a request doesn&apos;t create a contract or oblige either of us to work together.</li>
            <li>
              Only send information you have the right to share. We treat it as confidential, as described in our{" "}
              <Link href="/privacy">Privacy policy</Link>, and can sign an NDA before you share full details.
            </li>
            <li>Your ideas and designs remain yours. Ownership of work we do for you is set out in the project contract.</li>
          </ul>

          <h2>Client accounts</h2>
          <p>
            If you create an account, keep your password private and tell us straight away if you think someone else has
            used it. We may suspend accounts that are misused.
          </p>

          <h2>Acceptable use</h2>
          <p>
            Don&apos;t try to break, overload or gain unauthorised access to the site, send spam or harmful files through
            its forms, or copy large parts of it automatically.
          </p>

          <h2>Our content</h2>
          <p>
            The text, design and logo on this site belong to {site.name}. Client names are shown with permission and
            belong to their owners. You may share links to our pages but may not reuse our content without permission.
          </p>

          <h2>Liability</h2>
          <p>
            We work hard to keep the site accurate and available, but it is provided &quot;as is&quot;. To the extent the
            law allows, we aren&apos;t liable for losses caused by relying on general information on the site or by the
            site being unavailable. Nothing in these terms limits liability that can&apos;t be limited by law.
          </p>

          <h2>Changes</h2>
          <p>We may update these terms. The date at the top shows the latest version.</p>

          <h2>Governing law</h2>
          <p>These terms are governed by the laws of India. Disputes are handled by the courts of Maharashtra, India.</p>

          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={`mailto:${email}`}>{email}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
