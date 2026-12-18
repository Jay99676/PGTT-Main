import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.name} collects, uses and protects the information you share through this website.`,
};

// DRAFT written from what the site actually collects (December 2026). Have it
// reviewed by a lawyer before launch. Update it when something changes, e.g.:
// analytics are added, AI tools are switched on (text is then sent to Anthropic),
// or the hosting/email provider is chosen.
const LAST_UPDATED = "18 December 2026";

export default function Page() {
  const { email, address } = site.contact;
  return (
    <>
      <PageHero title="Privacy policy" intro={`Last updated ${LAST_UPDATED}`} crumbs={[{ label: "Privacy policy" }]} />
      <section className="section">
        <div className="container-site article max-w-[70ch] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          <p>
            This policy explains what information {site.name} (&quot;we&quot;, &quot;us&quot;) collects through this
            website, why, and the choices you have. We follow India&apos;s Digital Personal Data Protection Act, 2023.
          </p>

          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>Project requests.</strong> When you use the Start a project form: your name, company, email, phone
              number, and the product details, reference links and preferences you choose to share.
            </li>
            <li>
              <strong>Accounts.</strong> If you create a client account: your name, company and email. Your password is
              stored only in scrambled (hashed) form, so we can never see it.
            </li>
            <li>
              <strong>Waitlist.</strong> If you ask to hear about upcoming tools: your email and, optionally, your company.
            </li>
            <li>
              <strong>Technical data.</strong> Your IP address is used briefly to stop spam and repeated login attempts.
            </li>
          </ul>

          <h2>Cookies</h2>
          <p>
            We use one essential cookie, and only when you log in, to keep you signed in. We don&apos;t use advertising
            or tracking cookies.
          </p>

          <h2>How we use your information</h2>
          <ul>
            <li>To reply to your enquiry, prepare proposals and deliver the work you ask for.</li>
            <li>To run your client account and show you your own project requests.</li>
            <li>To tell you about the tools you signed up for, if you joined the waitlist.</li>
            <li>To keep the website secure and prevent abuse.</li>
          </ul>
          <p>We don&apos;t sell your information or use it for advertising.</p>

          <h2>Confidentiality of your product ideas</h2>
          <p>
            Product details you send us are treated as confidential and shared only with the team members working on your
            request. We&apos;re happy to sign a non-disclosure agreement (NDA) before you share full details: tick the
            NDA box on the form or ask us.
          </p>

          <h2>Who we share it with</h2>
          <p>
            Only with service providers that help us run this website, such as our hosting and email providers, under
            confidentiality obligations, and where the law requires it.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep project requests and account details for as long as needed to work with you and to meet legal and
            accounting requirements, and then delete them. You can ask us to delete your information sooner.
          </p>

          <h2>Your rights</h2>
          <p>
            You can ask to see, correct or delete the personal information we hold about you, or withdraw your consent,
            by emailing <a href={`mailto:${email}`}>{email}</a>. We&apos;ll reply within 30 days.
          </p>

          <h2>Contact</h2>
          <p>
            Questions or complaints about privacy: <a href={`mailto:${email}`}>{email}</a>, or write to {site.name},{" "}
            {address}.
          </p>
        </div>
      </section>
    </>
  );
}
